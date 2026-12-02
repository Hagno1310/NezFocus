import { Module } from '@nestjs/common';
import { AttachmentsModule } from '../attachments/attachments.module.js';
import { BansController } from './bans.controller.js';
import { ChannelEvents } from './channel-events.js';
import { ChannelOverwritesService } from './channel-overwrites.service.js';
import { ChannelsController } from './channels.controller.js';
import { ChannelsRepository } from './channels.repository.js';
import { ChannelsService } from './channels.service.js';
import { InvitePageController } from './invite-page.controller.js';
import { InviteCodes, RandomInviteCodes } from './invite-rules.js';
import { InvitesController } from './invites.controller.js';
import { InvitesRepository } from './invites.repository.js';
import { InvitesService } from './invites.service.js';
import { MembersController } from './members.controller.js';
import { MembersRepository } from './members.repository.js';
import { MembersService } from './members.service.js';
import { ModerationRepository } from './moderation.repository.js';
import { ModerationService } from './moderation.service.js';
import { RolesController } from './roles.controller.js';
import { RolesRepository } from './roles.repository.js';
import { RolesService } from './roles.service.js';
import { ServersController } from './servers.controller.js';
import { ServersRepository } from './servers.repository.js';
import { ServersService } from './servers.service.js';

@Module({
  imports: [AttachmentsModule],
  controllers: [
    ServersController,
    ChannelsController,
    RolesController,
    MembersController,
    BansController,
    InvitesController,
    InvitePageController,
  ],
  providers: [
    ServersRepository,
    ServersService,
    ChannelsRepository,
    ChannelsService,
    ChannelEvents,
    ChannelOverwritesService,
    RolesRepository,
    RolesService,
    MembersRepository,
    MembersService,
    ModerationRepository,
    ModerationService,
    InvitesRepository,
    InvitesService,
    { provide: InviteCodes, useClass: RandomInviteCodes },
  ],
  // The Gateway lists the user's servers in READY; ServersRepository gives its fanout the
  // members (REQ-MSG-07). Reports act through ModerationService (REQ-SAFE-01).
  exports: [
    ServersService,
    ServersRepository,
    ModerationService,
    ChannelsService, // the Task Board switch (P4-A1.2 #163)
  ],
})
export class ServersModule {}
