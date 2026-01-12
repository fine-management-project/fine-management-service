import { BaseResponseMapper } from 'src/common/mappers/base.response.mapper';
import {
  Body,
  Controller,
  Delete,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { AdminGuard } from 'src/common/guards/admin.guard';
import { JWTAuthGuard } from 'src/common/guards/jwt.guard';
import { CreateFineRequest } from '../dtos/requests/fines/create-fine.request';
import { AdminFineService } from '../services/admin-fine.service';
import { FineResponseMapper } from '../mappers/responses/fine.response.mapper';
import { UpdateFineCommonFieldsRequest } from '../dtos/requests/fines/update-fine-common-fields.request';
import { UpdateFineStatusRequest } from '../dtos/requests/fines/update-fine-status.request';

@ApiTags('admin/fines')
@UseGuards(JWTAuthGuard, AdminGuard)
@Controller('admin/fines')
export class AdminFineController {
  constructor(private readonly adminFineService: AdminFineService) {}

  @Post()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Admin: Create fine' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Returns created fine',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Admin access is required',
  })
  async createFine(@Body() body: CreateFineRequest) {
    const fine = await this.adminFineService.createFine(body);

    return BaseResponseMapper.toBaseResponse(
      FineResponseMapper.toBasicFineResponse(fine),
    );
  }

  @Patch('/:id/common-fields')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Admin: Update fine common fields' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Returns updated fine',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Admin access is required',
  })
  async updateFineCommonFields(
    @Param('id') id: string,
    @Body() body: UpdateFineCommonFieldsRequest,
  ) {
    const fine = await this.adminFineService.updateFineCommonFields(id, body);

    return BaseResponseMapper.toBaseResponse(
      FineResponseMapper.toBasicFineResponse(fine),
    );
  }

  @Patch('/:id/status')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Admin: Update fine status either to NEW or CLOSED',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Returns updated fine',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Admin access is required',
  })
  async updateFineStatus(
    @Param('id') id: string,
    @Body() body: UpdateFineStatusRequest,
  ) {
    const fine = await this.adminFineService.updateFineStatus(id, body);

    return BaseResponseMapper.toBaseResponse(
      FineResponseMapper.toBasicFineResponse(fine),
    );
  }

  @Delete('/:id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Admin: Delete fine',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Returns nothing',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Admin access is required',
  })
  async deleteFine(@Param('id') id: string) {
    await this.adminFineService.deleteFine(id);
  }
}
