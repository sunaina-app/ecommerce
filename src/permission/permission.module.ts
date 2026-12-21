import { Module } from '@nestjs/common';
import { PermissionController } from './permission.controller';
import { PermissionService } from './permission.service';
import { MongooseModule } from '@nestjs/mongoose';
import { Permission, PermissionSchema } from './schemas/permission.schema';
import { PermissionGuard } from './permission.guard';
import { Users, UsersSchema } from 'src/users/schemas/users.schema';

@Module({
  controllers: [PermissionController],
  providers: [PermissionService,PermissionGuard],
  exports: [PermissionService,PermissionGuard],
  imports: [MongooseModule.forFeature([{ name: Permission.name, schema: PermissionSchema },{ name: Users.name, schema: UsersSchema },])]
})
export class PermissionModule { }
