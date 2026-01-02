import { JWTAuthGuard } from 'src/common/guards/jwt.guard';
import { FineService } from './../services/fine.service';
import {
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  UseGuards,
} from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { BaseResponseMapper } from 'src/common/mappers/base.response.mapper';
import { OptionResponseMapper } from 'src/common/mappers/option.response.mapper';

@ApiTags('common')
@UseGuards(JWTAuthGuard)
@Controller()
export class CommonController {
  constructor(private readonly fineService: FineService) {}

  @Get('/fine-types')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Admin: Get fine types' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Returns fine types',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Admin access is required',
  })
  async getFineTypes() {
    const fineTypes = await this.fineService.getFineTypes();

    return BaseResponseMapper.toBaseResponse(
      fineTypes.map(OptionResponseMapper.toBaseOptionResponse),
    );
  }
}
