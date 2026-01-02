import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { AdminGuard } from 'src/common/guards/admin.guard';
import { JWTAuthGuard } from 'src/common/guards/jwt.guard';
import { CreateFineRequest } from '../dtos/requests/fines/create-fine.request';
import { AdminFineService } from '../services/admin-fine.service';
import { FineResponseMapper } from '../mappers/responses/fine.response.mapper';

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

    return FineResponseMapper.toBasicFineResponse(fine);
  }
}
