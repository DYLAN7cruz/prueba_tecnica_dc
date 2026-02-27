import { IsNotEmpty, IsString, MinLength } from 'class-validator';

export class CreateNewsDto {
  @IsNotEmpty({ message: 'El título es obligatorio' })
  @IsString()
  @MinLength(5)
  titulo: string;

  @IsNotEmpty({ message: 'La descripción es obligatoria' })
  @IsString()
  descripcion: string;

  @IsNotEmpty({ message: 'El contenido es obligatorio' })
  @IsString()
  contenido: string;

  @IsNotEmpty({ message: 'El autor es obligatorio' })
  @IsString()
  autor: string;
}