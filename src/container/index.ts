import { createLogger, type Logger } from '../logger.js';
import {
  ErrorService,
  MathService,
  type IErrorService,
  type IMathService,
} from '../services/index.js';

export interface IContainer {
  logger: Logger;
  mathService: IMathService;
  errorService: IErrorService;
}

export default function createContainer(
  overrides: Partial<IContainer> = {},
): IContainer {
  const logger = overrides.logger ?? createLogger();
  return {
    logger,
    mathService: overrides.mathService ?? new MathService(),
    errorService: overrides.errorService ?? new ErrorService(logger),
  };
}
