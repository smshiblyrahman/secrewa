import { IsString, IsNotEmpty } from 'class-validator';

export class SendCodeDto {
  @IsString()
  @IsNotEmpty()
  phoneNumber: string;

  @IsString()
  @IsNotEmpty()
  countryCode: string;
}
