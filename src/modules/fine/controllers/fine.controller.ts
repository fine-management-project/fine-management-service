import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { CorrectUserGuard } from 'src/common/guards/correct-user.guard';
import { JWTAuthGuard } from 'src/common/guards/jwt.guard';
import { FineService } from '../services/fine.service';
import { AuthUser } from 'src/common/types/express';
import { Request } from 'express';
import { FineResponseMapper } from '../mappers/responses/fine.response.mapper';
import { GetFinesByUserIdRequest } from '../dtos/requests/fines/get-fines-by-user-id.request';
import { BasePaginatedResponse } from '../../../common/responses/base.response';
import { BasicFineResponse } from '../dtos/responses/fines/fine.response';
import { BaseResponseMapper } from 'src/common/mappers/base.response.mapper';
import { FineSignService } from '../services/fine-sign.service';

@ApiTags('fines')
@UseGuards(JWTAuthGuard)
@Controller('fines')
export class FineController {
  constructor(
    private readonly fineService: FineService,
    private readonly fineSignService: FineSignService,
  ) {}

  @Get(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Get fine by id' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Returns fine by id',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Admin access or correct user is required',
  })
  async getFineById(@Param('id') id: string, @Req() request: Request) {
    const user: AuthUser | undefined = request.user;

    const fine = await this.fineService.getFineById(
      id,
      user?.['user/id'] ?? '',
      user?.['user/roles'] ?? [],
    );

    return BaseResponseMapper.toBaseResponse(
      FineResponseMapper.toBasicFineResponse(fine),
    );
  }

  @Post('/user/:id')
  @UseGuards(CorrectUserGuard)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Get fine by id' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Returns fine by id',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Admin access or correct user is required',
  })
  async getFinesByUserId(
    @Param('id') id: string,
    @Body() body: GetFinesByUserIdRequest,
  ): Promise<BasePaginatedResponse<BasicFineResponse>> {
    const { data: fines, total } = await this.fineService.getFinesByUserId(
      id,
      body,
    );

    return BaseResponseMapper.toBasePaginatedResponse(
      fines.map(FineResponseMapper.toBasicFineResponse, total),
    );
  }

  @Post('/:id/sign')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Sign fine by id' })
  @ApiResponse({
    status: HttpStatus.OK,
    description:
      'Initiates signing process and returns fine with initially changed status',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Only assigned user can sign the fine.',
  })
  async signFine(@Param('id') id: string, @Req() request: Request) {
    const user: AuthUser | undefined = request.user;

    const fine = await this.fineSignService.requestFineSign(
      id,
      user?.['user/id'] ?? '',
      user?.email ?? '',
    );

    return BaseResponseMapper.toBaseResponse(
      FineResponseMapper.toBasicFineResponse(fine),
    );
  }
}
