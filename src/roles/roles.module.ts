import { Module } from '@nestjs/common';
import { RolesController } from './roles.controller';
import { RolesService } from './roles.service';
import { MongooseModule } from '@nestjs/mongoose';
import { Roles, RoleSchema } from './schemas/roles.schema';
import { UsersModule } from 'src/users/users.module';
import { RolesSeeder } from './roles.seeder';

@Module({
  controllers: [RolesController],
  providers: [RolesService,RolesSeeder],
  imports:[UsersModule,MongooseModule.forFeature([{name:Roles.name,schema:RoleSchema}])],
  exports:[RolesService]
})
export class RolesModule {}
