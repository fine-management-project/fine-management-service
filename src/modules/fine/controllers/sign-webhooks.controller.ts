import {
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiOperation, ApiResponse } from '@nestjs/swagger';
import { SecretKey } from 'src/common/decorators/secret-key.decorator';
import { CorrectSignature } from 'src/common/guards/correct-signature.guard';
import { FineSignService } from '../services/fine-sign.service';

@Controller('webhooks/sign')
export class SignWebhooksController {
  constructor(private readonly fineSignService: FineSignService) {}

  @SecretKey('WEBHOOK_SIGN_COMPLETED_SIGNATURE_KEY')
  @UseGuards(CorrectSignature)
  @Post('/completed')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Webhook: signing of the document completed' })
  @ApiResponse({
    status: HttpStatus.OK,
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Incorrect signature was provided',
  })
  async signingCompleted() {
    await this.fineSignService.fineSignedSuccessfullyHandler();
  }

  @SecretKey('WEBHOOK_SIGN_DECLINED_SIGNATURE_KEY')
  @UseGuards(CorrectSignature)
  @Post('/declined')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Webhook: signing of the document declined' })
  @ApiResponse({
    status: HttpStatus.OK,
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'Incorrect signature was provided',
  })
  async signingDeclined() {
    await this.fineSignService.fineSignDeclinedHandler();
  }
}
