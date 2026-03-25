import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsInt,
  IsArray,
  ArrayUnique,
} from 'class-validator';

export class CreatePostDto {
  @IsString()
  @IsNotEmpty()
  title: string;

  @IsString()
  @IsOptional()
  content?: string;

  @IsInt()
  userId: number;

  @IsArray()
  @ArrayUnique()
  @IsInt({ each: true })
  @IsOptional()
  tagIds?: number[];
}
