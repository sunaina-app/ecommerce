import { Body, Controller, Post, Request, UseGuards } from '@nestjs/common';
import { AuthGuard } from 'src/common/guards/auth.guard';
import { OrderService } from './order.service';
import { OrderDto } from './dto/order.dto';
import { Types } from 'mongoose';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { PermissionGuard } from 'src/common/guards/permission.guard';
import { RequirePermissions } from 'src/common/decorators/permissions.decorator';
import { PERMISSIONS } from 'src/constants/permissions';

@ApiTags('Order')
@Controller({
    path: 'order',
    version: '1',
})
export class OrderController {

    constructor(private readonly order: OrderService) { }

    @Post('/placeOrder')
    @UseGuards(AuthGuard, PermissionGuard)
    @RequirePermissions(PERMISSIONS.ORDER.PLACE)
    @ApiOperation({summary :'Place Order'})
    @ApiBearerAuth('access-token')

    orderPlace(@Request() request:any, @Body() orderDto: OrderDto) {
        const userId = new Types.ObjectId(request.user.sub);
        return this.order.processOrder(userId, orderDto);
    }

}
