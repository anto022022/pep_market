/* eslint-disable prettier/prettier */
import { Global, Module } from '@nestjs/common';
import { ConfigService } from './config.service';

@Global()
@Module({
    providers: [
        {
            provide: ConfigService,
            useValue: new ConfigService(`env/.env.${process.env.NODE_ENV || 'development'}`)
        }
    ],
    exports: [ConfigService],
})
export default class ConfigServiceModule { }
