import { BadRequestException, Body, Controller, Delete, Param, Post, Put, UseGuards } from '@nestjs/common';
import { RolesService } from './roles.service';
import { RolesDto, UpdateRolesDto } from './dto/roles.dto';
import { Types } from 'mongoose';
import { ApiBearerAuth, ApiBody, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { PermissionGuard } from 'src/common/guards/permission.guard';
import { RequirePermissions } from 'src/common/decorators/permissions.decorator';
import { PERMISSIONS } from 'src/constants/permissions';
import { RolesSeeder } from './roles.seeder';

@ApiTags('Roles')

@Controller({
    path: 'roles',
    version: '1'
})
export class RolesController {

    constructor(private readonly roleService: RolesService,private readonly roleSeeder: RolesSeeder) { }

    @Post('/add')
    @UseGuards(AuthGuard('jwt'), PermissionGuard)
    @RequirePermissions(PERMISSIONS.ROLE.CREATE)
    @ApiOperation({summary: 'Create Role'})
    @ApiBody({type: RolesDto})
    @ApiBearerAuth('access-token')
    createRoles(@Body() rolesDto: RolesDto) {
        return this.roleService.createRole(rolesDto);
    }

    @Put('/update')
    @UseGuards(AuthGuard('jwt'), PermissionGuard)
    @RequirePermissions(PERMISSIONS.ROLE.UPDATE)
    @ApiOperation({summary: 'Update Role'})
    @ApiBody({type: UpdateRolesDto})
    @ApiBearerAuth('access-token')
    updateRoles(@Body() updateRolesDto: UpdateRolesDto) {
        return this.roleService.updateRole(updateRolesDto);
    }

    @Delete('/delete/:id')
    @UseGuards(AuthGuard('jwt'), PermissionGuard)
    @RequirePermissions(PERMISSIONS.ROLE.DELETE)
    @ApiOperation({summary: 'Delete Role'})
    @ApiBearerAuth('access-token')
    deleteRoles(@Param('id') id: string) {
        if (!Types.ObjectId.isValid(id)) {
            throw new BadRequestException('Invalid Role ID');
        }
        const objectId = new Types.ObjectId(id);
        return this.roleService.deleteRole(objectId);
    }

    @Delete('/deleteAll')
    @UseGuards(AuthGuard('jwt'), PermissionGuard)
    @RequirePermissions(PERMISSIONS.ROLE.DELETE_ALL)
    @ApiOperation({summary: 'Delete All Role'})
    @ApiBearerAuth('access-token')
    deleteAllRoles() {
        return this.roleService.deleteAllRole();
    }

    async onModuleInit(){
        await this.roleSeeder.seedDefaultRoles();
    }
}
