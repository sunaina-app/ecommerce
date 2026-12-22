import { Module } from '@nestjs/common';
import { UsersService } from './users.service';
import { UsersController } from './users.controller';
import { MongooseModule } from '@nestjs/mongoose';
import { Users, UsersSchema } from './schemas/users.schema';
import { Roles, RoleSchema } from 'src/roles/schemas/roles.schema';

@Module({
  providers: [UsersService],
  exports:[UsersService,MongooseModule],
  controllers: [UsersController],
  imports: [MongooseModule.forFeature([{name: Users.name, schema:UsersSchema},{name: Roles.name, schema:RoleSchema}])]
})
export class UsersModule {}
