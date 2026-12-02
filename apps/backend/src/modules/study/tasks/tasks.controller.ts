import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Patch,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import {
  CreateTaskRequest,
  MyTasksQuery,
  SetTaskBoardRequest,
  SnowflakeId,
  TaskHistoryQuery,
  TaskListQuery,
  TaskRoutes,
  UpdateTaskRequest,
  type Task,
  type TaskBoardResponse,
  type TaskHistoryEntry,
  type TaskListResponse,
} from '@nezfocus/shared';
import { z } from 'zod';
import { ZodValidationPipe } from '../../../common/zod-validation.pipe.js';
import { CurrentUser, type AuthUser } from '../../auth/auth.decorators.js';
import { TasksService } from './tasks.service.js';

const Id = new ZodValidationPipe(SnowflakeId);
// `@me`: "Tôi làm" / "Rút khỏi việc này".
const Target = new ZodValidationPipe(z.union([z.literal('@me'), SnowflakeId]));
const targetOf = (t: string) => (t === '@me' ? null : BigInt(t));

// SRS 5.3 Task (REQ-STUDY-06).
@Controller()
export class TasksController {
  constructor(private readonly tasks: TasksService) {}

  @Get(TaskRoutes.board)
  board(
    @CurrentUser() user: AuthUser,
    @Param('id', Id) channelId: string,
  ): Promise<TaskBoardResponse> {
    return this.tasks.board(user.userId, BigInt(channelId));
  }

  @Patch(TaskRoutes.board)
  setBoard(
    @CurrentUser() user: AuthUser,
    @Param('id', Id) channelId: string,
    @Body(new ZodValidationPipe(SetTaskBoardRequest)) body: SetTaskBoardRequest,
  ): Promise<TaskBoardResponse> {
    return this.tasks.setBoard(user.userId, BigInt(channelId), body.enabled);
  }

  @Get(TaskRoutes.list)
  list(
    @CurrentUser() user: AuthUser,
    @Param('id', Id) channelId: string,
    @Query(new ZodValidationPipe(TaskListQuery)) query: TaskListQuery,
  ): Promise<TaskListResponse> {
    return this.tasks.list(user.userId, BigInt(channelId), query);
  }

  @Get(TaskRoutes.mine)
  mine(
    @CurrentUser() user: AuthUser,
    @Query(new ZodValidationPipe(MyTasksQuery)) query: MyTasksQuery,
  ): Promise<TaskListResponse> {
    return this.tasks.mine(user.userId, query);
  }

  @Post(TaskRoutes.list)
  @HttpCode(201)
  create(
    @CurrentUser() user: AuthUser,
    @Param('id', Id) channelId: string,
    @Body(new ZodValidationPipe(CreateTaskRequest)) body: CreateTaskRequest,
  ): Promise<Task> {
    return this.tasks.create(user.userId, BigInt(channelId), body);
  }

  @Get(TaskRoutes.byId)
  get(
    @CurrentUser() user: AuthUser,
    @Param('id', Id) id: string,
  ): Promise<Task> {
    return this.tasks.get(user.userId, BigInt(id));
  }

  @Patch(TaskRoutes.byId)
  update(
    @CurrentUser() user: AuthUser,
    @Param('id', Id) id: string,
    @Body(new ZodValidationPipe(UpdateTaskRequest)) body: UpdateTaskRequest,
  ): Promise<Task> {
    return this.tasks.update(user.userId, BigInt(id), body);
  }

  @Delete(TaskRoutes.byId)
  @HttpCode(204)
  async remove(
    @CurrentUser() user: AuthUser,
    @Param('id', Id) id: string,
  ): Promise<void> {
    await this.tasks.remove(user.userId, BigInt(id));
  }

  @Put(TaskRoutes.assignee)
  assign(
    @CurrentUser() user: AuthUser,
    @Param('id', Id) id: string,
    @Param('userId', Target) target: string,
  ): Promise<Task> {
    return this.tasks.addAssignee(user.userId, BigInt(id), targetOf(target));
  }

  @Delete(TaskRoutes.assignee)
  unassign(
    @CurrentUser() user: AuthUser,
    @Param('id', Id) id: string,
    @Param('userId', Target) target: string,
  ): Promise<Task> {
    return this.tasks.removeAssignee(user.userId, BigInt(id), targetOf(target));
  }

  @Get(TaskRoutes.history)
  history(
    @CurrentUser() user: AuthUser,
    @Param('id', Id) id: string,
    @Query(new ZodValidationPipe(TaskHistoryQuery)) query: TaskHistoryQuery,
  ): Promise<TaskHistoryEntry[]> {
    return this.tasks.history(user.userId, BigInt(id), query);
  }
}
