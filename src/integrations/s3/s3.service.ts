import { Injectable } from '@nestjs/common';
import {
  DeleteObjectCommand,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import { ConfigService } from '@nestjs/config';
import { MimeType } from './enums/mime-type.enum';

@Injectable()
export class S3Service {
  private s3Client: S3Client;
  private bucket: string;

  constructor(private readonly configService: ConfigService) {
    this.s3Client = new S3Client({
      region: this.configService.get<string>('AWS_S3_REGION')!,
      endpoint: this.configService.get<string>('AWS_S3_ENDPOINT')!,
      forcePathStyle: true,
      credentials: {
        accessKeyId: this.configService.get<string>('AWS_ACCESS_KEY_ID')!,
        secretAccessKey: this.configService.get<string>(
          'AWS_SECRET_ACCESS_KEY',
        )!,
      },
    });
    this.bucket = this.configService.get<string>('AWS_S3_BUCKET')!;
  }

  async uploadFile(
    file: Buffer,
    key: string,
    mimeType: MimeType,
  ): Promise<string> {
    const command = new PutObjectCommand({
      Bucket: this.bucket,
      Key: key,
      Body: file,
      ContentType: mimeType,
    });

    await this.s3Client.send(command);

    return this.getS3Url(key);
  }

  async deleteFile(key: string): Promise<void> {
    const command = new DeleteObjectCommand({
      Bucket: this.bucket,
      Key: key,
    });

    await this.s3Client.send(command);
  }

  private getS3Url(key: string): string {
    const region = this.configService.get<string>('AWS_S3_REGION')!;
    const endpoint = this.configService.get<string>('AWS_S3_ENDPOINT')!;
    const urlTemplate = this.configService.get<string>('AWS_S3_URL_TEMPLATE')!;

    return urlTemplate
      .replace('{endpoint}', endpoint)
      .replace('{bucket}', this.bucket)
      .replace('{region}', region)
      .replace('{key}', key);
  }
}
