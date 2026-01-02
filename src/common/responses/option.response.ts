import { ApiProperty } from '@nestjs/swagger';

export class BasicOptionResponse<T> {
  @ApiProperty({
    description: 'Id',
    example: 'test-id',
  })
  id!: string;

  @ApiProperty({
    description: 'Value',
    example: 'Anything. Most likely string.',
  })
  value!: T;

  @ApiProperty({
    description: 'Label',
    example: 'Test',
  })
  label!: string;
}
