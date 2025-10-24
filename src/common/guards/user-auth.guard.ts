import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { Observable } from "rxjs";

@Injectable()
export class UserAuthGuard implements CanActivate{
    constructor(private readonly jwtService:JwtService){}
    canActivate(context: ExecutionContext): boolean | Promise<boolean> | Observable<boolean> {
        
        const req = context.switchToHttp().getRequest()
        const authHeader = req.headers.authorization
        if (!authHeader) {
            throw new UnauthorizedException("Auth header is not found")
        }
        const token = authHeader.split(" ")[1]
        if (!token) {
            throw new UnauthorizedException("Token is not found")
        }

        async function verify(token:string, jwtService:JwtService) {
            let decodedToken: any;
            
            try {
              decodedToken =await jwtService.verify(token, {
                secret: process.env.ACCESS_TOKEN_KEY,
              });
            } catch (error) {
                console.log(error);
                
              throw new UnauthorizedException({
                message: "Foydalanuvchi avtorizatsiyadan otmagan",
                error,
              });
            }
            return true
        }
        return verify(token,this.jwtService)
    }
}