import { BadRequestException, Body, Controller, Get, Param, Post, Request, UseGuards } from '@nestjs/common';
import { CartDto } from './dto/cart.dto';
import { CartService } from './cart.service';
import { AuthGuard } from 'src/common/guards/auth.guard';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Types } from 'mongoose';
import { PermissionGuard } from 'src/common/guards/permission.guard';
import { RequirePermissions } from 'src/common/decorators/permissions.decorator';
import { PERMISSIONS } from 'src/constants/permissions';

@ApiTags('Cart')
@Controller({
    path: 'cart',
    version: '1',
})
export class CartController {

    constructor(private readonly cartService: CartService) { }

    @Post('/addProduct')
    @UseGuards(AuthGuard, PermissionGuard)
    @RequirePermissions(PERMISSIONS.CART.ADD)
    @ApiOperation({ summary: 'Add product in the cart' })
    @ApiBearerAuth('access-token')

    addProductCart(@Request() request: any, @Body() cartDto: CartDto) {
        return this.cartService.addProductQuantityCart(request.user.sub, cartDto);
    }

    @Post('/deleteProduct')
    @UseGuards(AuthGuard, PermissionGuard)
    @RequirePermissions(PERMISSIONS.CART.DELETE)
    @ApiOperation({ summary: 'Delete Product from the cart' })
    @ApiBearerAuth('access-token')

    deleteProductCart(@Request() request: any, @Body() cartDto: CartDto) {
        return this.cartService.deleteProductQuantityCart(request.user.sub, cartDto);
    }

    @Get('/all/:userId')
    @UseGuards(AuthGuard, PermissionGuard)
    @RequirePermissions(PERMISSIONS.CART.FIND)
    @ApiOperation({ summary: 'Fetch all cart items' })
    @ApiBearerAuth('access-token')

    fetchCart(@Param('userId') userId: string) {
        if (!(Types.ObjectId.isValid(userId))) {
            throw new BadRequestException('Invalid user id');
        }
        const objectId = new Types.ObjectId(userId);
        return this.cartService.fetchAllCartProduct(objectId);
    }
}
