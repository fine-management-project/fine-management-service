import { Test, TestingModule } from '@nestjs/testing';
import { AdminFineService } from './admin-fine.service';
import { FineRepository } from '../repositories/fine.repository';
import { DomainEventEmitterService } from 'src/common/services/domain-event-emitter.service';
import { CannotFindFineByIdException } from '../exceptions/common.exceptions';
import {
  fineEntityMock,
  fineEntityPaidMock,
} from '../domain/entities/__tests__/fine.entity.mock';
import {
  CannotCreateFineException,
  CannotDeleteFineException,
  CannotSetStatusDirectlyException,
} from '../exceptions/admin-fine.service.exceptions';
import { FineId } from '../domain/value-objects/fine-id.vo';
import { DeleteFineEvent } from '../domain/events/deleted-fine.event';
import { CreateFineRequest } from '../dtos/requests/fines/create-fine.request';
import { Currency } from '../domain/enums/currency.enum';
import { FineTypeEnum } from '../domain/enums/fine-type.enum';
import { InvalidReasonLengthException } from '../domain/exceptions/reason.exceptions';
import { MIN_REASON_LENGTH, Reason } from '../domain/value-objects/reason.vo';
import { InvalidAmountException } from '../domain/exceptions/amount.exceptions';
import { Fine as FineEntity } from '../domain/entities/fine.entity';
import { UserId } from '../domain/value-objects/user-id.vo';
import { Amount } from '../domain/value-objects/amount.vo';
import { FineStatus } from '../domain/value-objects/fine-status.vo';
import { CreatedFineEvent } from '../domain/events/created-fine.event';
import { UpdateFineCommonFieldsRequest } from '../dtos/requests/fines/update-fine-common-fields.request';
import {
  CannotUpdateCommonFineFieldsException,
  CannotUpdatePaidFineException,
} from '../domain/exceptions/fine.exceptions';
import { FineEvent } from '../domain/enums/fine-event.enum';
import { UpdateFineStatusRequest } from '../dtos/requests/fines/update-fine-status.request';
import { FineStatusEnum } from '../domain/enums/fine-status.enum';

const createFineRequestDtoMock: CreateFineRequest = {
  userId: 'user-id',
  issuerId: 'issuer-id',
  reason: 'Some reason for testing purposes only here!',
  amount: 500,
  currency: Currency.USD,
  type: FineTypeEnum.TRAFFIC,
};

const updateFineCommonFieldsDtoMock: UpdateFineCommonFieldsRequest = {
  reason: createFineRequestDtoMock.reason,
  amount: createFineRequestDtoMock.amount,
  currency: createFineRequestDtoMock.currency,
  type: createFineRequestDtoMock.type,
};

const updateFineStatusDtoMock: UpdateFineStatusRequest = {
  status: FineStatusEnum.CLOSED,
};

const userId = new UserId(createFineRequestDtoMock.userId);
const issuerId = new UserId(createFineRequestDtoMock.issuerId);
const reason = new Reason(createFineRequestDtoMock.reason);
const amount = new Amount(createFineRequestDtoMock.amount);
const status = new FineStatus();

const defaultFineRepositoryMock = {
  createFine: jest.fn().mockResolvedValue(fineEntityMock),
  updateFine: jest.fn().mockResolvedValue(fineEntityMock),
  getFineById: jest.fn().mockResolvedValue(fineEntityMock),
  deleteFine: jest.fn(),
};

const defaultDomainEventEmitterServiceMock = {
  emitEvents: jest.fn(),
};

describe('AdminFineService', () => {
  let service: AdminFineService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AdminFineService,
        {
          provide: FineRepository,
          useValue: defaultFineRepositoryMock,
        },
        {
          provide: DomainEventEmitterService,
          useValue: defaultDomainEventEmitterServiceMock,
        },
      ],
    }).compile();

    service = module.get<AdminFineService>(AdminFineService);
  });

  afterEach(() => {
    jest.clearAllMocks();
    jest.restoreAllMocks();
  });

  describe('createFine', () => {
    it('should throw an error, if user id is incorrect in DTO', () => {
      expect(
        service.createFine({ ...createFineRequestDtoMock, userId: '' }),
      ).rejects.toThrow('Empty value was provided for UserId!');
    });

    it('should throw an error, if issuer id is incorrect in DTO', () => {
      expect(
        service.createFine({ ...createFineRequestDtoMock, issuerId: '' }),
      ).rejects.toThrow('Empty value was provided for UserId!');
    });

    it('should throw an error, if reason is incorrect in DTO', () => {
      expect(
        service.createFine({ ...createFineRequestDtoMock, reason: '123' }),
      ).rejects.toThrow(new InvalidReasonLengthException(MIN_REASON_LENGTH));
    });

    it('should throw an error, if amount is incorrect in DTO', () => {
      expect(
        service.createFine({ ...createFineRequestDtoMock, amount: -1 }),
      ).rejects.toThrow(new InvalidAmountException());
    });

    it('should call fine create fine with correct values', async () => {
      const fineEntityCreateMock = jest.fn();

      jest.spyOn(FineEntity, 'create').mockImplementation(fineEntityCreateMock);

      await service.createFine(createFineRequestDtoMock);

      expect(fineEntityCreateMock).toHaveBeenCalledWith(
        userId,
        issuerId,
        reason,
        amount,
        createFineRequestDtoMock.type,
        status,
        createFineRequestDtoMock.currency,
      );
    });

    it('should call createFine on repository with correct value', async () => {
      const newFine = FineEntity.create(
        userId,
        issuerId,
        reason,
        amount,
        createFineRequestDtoMock.type,
        status,
        createFineRequestDtoMock.currency,
      );

      jest.spyOn(FineEntity, 'create').mockReturnValue(newFine);
      const createFineMock = jest.fn().mockResolvedValue(newFine);

      const module: TestingModule = await Test.createTestingModule({
        providers: [
          AdminFineService,
          {
            provide: FineRepository,
            useValue: {
              ...defaultFineRepositoryMock,
              createFine: createFineMock,
            },
          },
          {
            provide: DomainEventEmitterService,
            useValue: defaultDomainEventEmitterServiceMock,
          },
        ],
      }).compile();

      service = module.get<AdminFineService>(AdminFineService);

      await service.createFine(createFineRequestDtoMock);

      expect(createFineMock).toHaveBeenCalledWith(newFine);
    });

    it('should throw an error, if fine was not created in the repository', async () => {
      const module: TestingModule = await Test.createTestingModule({
        providers: [
          AdminFineService,
          {
            provide: FineRepository,
            useValue: {
              ...defaultFineRepositoryMock,
              createFine: jest.fn().mockResolvedValue(null),
            },
          },
          {
            provide: DomainEventEmitterService,
            useValue: defaultDomainEventEmitterServiceMock,
          },
        ],
      }).compile();

      service = module.get<AdminFineService>(AdminFineService);

      expect(service.createFine(createFineRequestDtoMock)).rejects.toThrow(
        new CannotCreateFineException(),
      );
    });

    it('should emit event, if fine was created successfully', async () => {
      const newFine = FineEntity.create(
        userId,
        issuerId,
        reason,
        amount,
        createFineRequestDtoMock.type,
        status,
        createFineRequestDtoMock.currency,
      );

      jest.spyOn(FineEntity, 'create').mockReturnValue(newFine);
      const createFineMock = jest.fn().mockResolvedValue(newFine);

      const emitEventsMock = jest.fn();

      const module: TestingModule = await Test.createTestingModule({
        providers: [
          AdminFineService,
          {
            provide: FineRepository,
            useValue: {
              ...defaultFineRepositoryMock,
              createFine: createFineMock,
            },
          },
          {
            provide: DomainEventEmitterService,
            useValue: {
              emitEvents: emitEventsMock,
            },
          },
        ],
      }).compile();

      service = module.get<AdminFineService>(AdminFineService);

      await service.createFine(createFineRequestDtoMock);

      expect(emitEventsMock).toHaveBeenCalledWith([
        new CreatedFineEvent(newFine),
      ]);
    });
  });

  describe('updateFineCommonFields', () => {
    it('should throw an error, if incorrect fine id is provided', () => {
      expect(
        service.updateFineCommonFields('', updateFineCommonFieldsDtoMock),
      ).rejects.toThrow('Empty value was provided for FineId!');
    });

    it('should throw an error, if fine was not found by id', async () => {
      const module: TestingModule = await Test.createTestingModule({
        providers: [
          AdminFineService,
          {
            provide: FineRepository,
            useValue: {
              ...defaultFineRepositoryMock,
              getFineById: jest.fn().mockResolvedValue(null),
            },
          },
          {
            provide: DomainEventEmitterService,
            useValue: defaultDomainEventEmitterServiceMock,
          },
        ],
      }).compile();

      service = module.get<AdminFineService>(AdminFineService);

      expect(
        service.updateFineCommonFields(
          'fine-id',
          updateFineCommonFieldsDtoMock,
        ),
      ).rejects.toThrow(new CannotFindFineByIdException());
    });

    it('should throw an error, if found fine cannot be updated', async () => {
      const module: TestingModule = await Test.createTestingModule({
        providers: [
          AdminFineService,
          {
            provide: FineRepository,
            useValue: {
              ...defaultFineRepositoryMock,
              getFineById: jest.fn().mockResolvedValue(fineEntityPaidMock),
            },
          },
          {
            provide: DomainEventEmitterService,
            useValue: defaultDomainEventEmitterServiceMock,
          },
        ],
      }).compile();

      service = module.get<AdminFineService>(AdminFineService);

      expect(
        service.updateFineCommonFields(
          'fine-id',
          updateFineCommonFieldsDtoMock,
        ),
      ).rejects.toThrow(new CannotUpdateCommonFineFieldsException());
    });

    it('should throw an error, if amount is incorrect in DTO', () => {
      expect(
        service.updateFineCommonFields('fine-id', {
          ...updateFineCommonFieldsDtoMock,
          amount: -1,
        }),
      ).rejects.toThrow(new InvalidAmountException());
    });

    it('should call updateFine on repository with correct value', async () => {
      const foundFine = FineEntity.create(
        userId,
        issuerId,
        reason,
        amount,
        createFineRequestDtoMock.type,
        status,
        createFineRequestDtoMock.currency,
      );
      const updatedFine = new FineEntity(
        foundFine.id,
        userId,
        issuerId,
        new Reason(updateFineCommonFieldsDtoMock.reason),
        new Amount(updateFineCommonFieldsDtoMock.amount),
        updateFineCommonFieldsDtoMock.type,
        status,
        updateFineCommonFieldsDtoMock.currency,
      );

      const updateFineMock = jest.fn().mockResolvedValue(updatedFine);

      const module: TestingModule = await Test.createTestingModule({
        providers: [
          AdminFineService,
          {
            provide: FineRepository,
            useValue: {
              ...defaultFineRepositoryMock,
              getFineById: jest.fn().mockResolvedValue(foundFine),
              updateFine: updateFineMock,
            },
          },
          {
            provide: DomainEventEmitterService,
            useValue: defaultDomainEventEmitterServiceMock,
          },
        ],
      }).compile();

      service = module.get<AdminFineService>(AdminFineService);

      await service.updateFineCommonFields(
        'fine-id',
        updateFineCommonFieldsDtoMock,
      );

      expect(updateFineMock).toHaveBeenCalled();
      expect(updateFineMock.mock.calls[0][0].reason).toEqual(
        updatedFine.reason,
      );
      expect(updateFineMock.mock.calls[0][0].amount).toEqual(
        updatedFine.amount,
      );
      expect(updateFineMock.mock.calls[0][0].type).toEqual(updatedFine.type);
      expect(updateFineMock.mock.calls[0][0].currency).toEqual(
        updatedFine.currency,
      );
    });

    it('should throw an error, if fine was not updated in the repository', async () => {
      const module: TestingModule = await Test.createTestingModule({
        providers: [
          AdminFineService,
          {
            provide: FineRepository,
            useValue: {
              ...defaultFineRepositoryMock,
              updateFine: jest.fn().mockResolvedValue(null),
            },
          },
          {
            provide: DomainEventEmitterService,
            useValue: defaultDomainEventEmitterServiceMock,
          },
        ],
      }).compile();

      service = module.get<AdminFineService>(AdminFineService);

      expect(
        service.updateFineCommonFields(
          'fine-id',
          updateFineCommonFieldsDtoMock,
        ),
      ).rejects.toThrow(new CannotUpdateCommonFineFieldsException());
    });

    it('should emit events and return updated fine', async () => {
      const foundFine = FineEntity.create(
        userId,
        issuerId,
        reason,
        amount,
        createFineRequestDtoMock.type,
        status,
        createFineRequestDtoMock.currency,
      );
      const updatedFine = new FineEntity(
        foundFine.id,
        userId,
        issuerId,
        new Reason(updateFineCommonFieldsDtoMock.reason),
        new Amount(updateFineCommonFieldsDtoMock.amount),
        updateFineCommonFieldsDtoMock.type,
        status,
        updateFineCommonFieldsDtoMock.currency,
      );

      const updateFineMock = jest.fn().mockResolvedValue(updatedFine);
      const emitEventsMock = jest.fn();

      const module: TestingModule = await Test.createTestingModule({
        providers: [
          AdminFineService,
          {
            provide: FineRepository,
            useValue: {
              ...defaultFineRepositoryMock,
              getFineById: jest.fn().mockResolvedValue(foundFine),
              updateFine: updateFineMock,
            },
          },
          {
            provide: DomainEventEmitterService,
            useValue: {
              emitEvents: emitEventsMock,
            },
          },
        ],
      }).compile();

      service = module.get<AdminFineService>(AdminFineService);

      const result = await service.updateFineCommonFields(
        'fine-id',
        updateFineCommonFieldsDtoMock,
      );

      expect(result.isEqual(updatedFine)).toBeTruthy();

      expect(emitEventsMock).toHaveBeenCalled();

      const event = emitEventsMock.mock.calls[0][0][0];
      expect(event.eventName).toEqual(FineEvent.FINE_UPDATED);
      expect(foundFine.isEqual(event.payload.old)).toBeTruthy();
      expect(result.isEqual(event.payload.new)).toBeTruthy();
    });
  });

  describe('updateFineStatus', () => {
    it('should throw an error, if incorrect fine id is provided', () => {
      expect(
        service.updateFineStatus('', updateFineStatusDtoMock),
      ).rejects.toThrow('Empty value was provided for FineId!');
    });

    it('should throw an error, if status is not new or close', () => {
      expect(
        service.updateFineStatus('fine-id', {
          status: FineStatusEnum.PROCESSING_PAYMENT,
        }),
      ).rejects.toThrow(
        new CannotSetStatusDirectlyException(FineStatusEnum.PROCESSING_PAYMENT),
      );
    });

    it('should throw an error, if fine was not found by id', async () => {
      const module: TestingModule = await Test.createTestingModule({
        providers: [
          AdminFineService,
          {
            provide: FineRepository,
            useValue: {
              ...defaultFineRepositoryMock,
              getFineById: jest.fn().mockResolvedValue(null),
            },
          },
          {
            provide: DomainEventEmitterService,
            useValue: defaultDomainEventEmitterServiceMock,
          },
        ],
      }).compile();

      service = module.get<AdminFineService>(AdminFineService);

      expect(
        service.updateFineStatus('fine-id', updateFineStatusDtoMock),
      ).rejects.toThrow(new CannotFindFineByIdException());
    });

    it('should throw an error, if found fine cannot be updated', async () => {
      const module: TestingModule = await Test.createTestingModule({
        providers: [
          AdminFineService,
          {
            provide: FineRepository,
            useValue: {
              ...defaultFineRepositoryMock,
              getFineById: jest.fn().mockResolvedValue(fineEntityPaidMock),
            },
          },
          {
            provide: DomainEventEmitterService,
            useValue: defaultDomainEventEmitterServiceMock,
          },
        ],
      }).compile();

      service = module.get<AdminFineService>(AdminFineService);

      expect(
        service.updateFineStatus('fine-id', updateFineStatusDtoMock),
      ).rejects.toThrow(new CannotUpdatePaidFineException());
    });

    it('should emit events and return updated fine', async () => {
      const foundFine = FineEntity.create(
        userId,
        issuerId,
        reason,
        amount,
        createFineRequestDtoMock.type,
        status,
        createFineRequestDtoMock.currency,
      );
      const updatedFine = new FineEntity(
        foundFine.id,
        userId,
        issuerId,
        reason,
        amount,
        createFineRequestDtoMock.type,
        new FineStatus(updateFineStatusDtoMock.status),
        createFineRequestDtoMock.currency,
      );

      const updateFineMock = jest.fn().mockResolvedValue(updatedFine);
      const emitEventsMock = jest.fn();

      const module: TestingModule = await Test.createTestingModule({
        providers: [
          AdminFineService,
          {
            provide: FineRepository,
            useValue: {
              ...defaultFineRepositoryMock,
              getFineById: jest.fn().mockResolvedValue(foundFine.duplicate()),
              updateFine: updateFineMock,
            },
          },
          {
            provide: DomainEventEmitterService,
            useValue: {
              emitEvents: emitEventsMock,
            },
          },
        ],
      }).compile();

      service = module.get<AdminFineService>(AdminFineService);

      const result = await service.updateFineStatus(
        'fine-id',
        updateFineStatusDtoMock,
      );

      expect(result.isEqual(updatedFine)).toBeTruthy();

      expect(emitEventsMock).toHaveBeenCalled();

      const event = emitEventsMock.mock.calls[0][0][0];
      expect(event.eventName).toEqual(FineEvent.FINE_UPDATED);
      console.log('foundFine', foundFine);
      console.log('event.payload.old', event.payload.old);
      expect(foundFine.isEqual(event.payload.old)).toBeTruthy();
      expect(result.isEqual(event.payload.new)).toBeTruthy();
    });
  });

  describe('deleteFine', () => {
    it('should throw an error, if incorrect fine id is provided', () => {
      expect(service.deleteFine('')).rejects.toThrow(
        'Empty value was provided for FineId!',
      );
    });

    it('should throw an error, if fine was not found by id', async () => {
      const module: TestingModule = await Test.createTestingModule({
        providers: [
          AdminFineService,
          {
            provide: FineRepository,
            useValue: {
              ...defaultFineRepositoryMock,
              getFineById: jest.fn().mockResolvedValue(null),
            },
          },
          {
            provide: DomainEventEmitterService,
            useValue: defaultDomainEventEmitterServiceMock,
          },
        ],
      }).compile();

      service = module.get<AdminFineService>(AdminFineService);

      expect(service.deleteFine('id')).rejects.toThrow(
        new CannotFindFineByIdException(),
      );
    });

    it('should throw an error, if found fine cannot be deleted', async () => {
      const module: TestingModule = await Test.createTestingModule({
        providers: [
          AdminFineService,
          {
            provide: FineRepository,
            useValue: {
              ...defaultFineRepositoryMock,
              getFineById: jest.fn().mockResolvedValue(fineEntityPaidMock),
            },
          },
          {
            provide: DomainEventEmitterService,
            useValue: defaultDomainEventEmitterServiceMock,
          },
        ],
      }).compile();

      service = module.get<AdminFineService>(AdminFineService);

      expect(service.deleteFine('id')).rejects.toThrow(
        new CannotDeleteFineException(),
      );
    });

    it('should call deleteFine on the repository and emit correct event, if fine is suitable for delete ', async () => {
      const deleteFineMock = jest.fn();
      const emitEventsMock = jest.fn();

      const module: TestingModule = await Test.createTestingModule({
        providers: [
          AdminFineService,
          {
            provide: FineRepository,
            useValue: {
              ...defaultFineRepositoryMock,
              getFineById: jest.fn().mockResolvedValue(fineEntityMock),
              deleteFine: deleteFineMock,
            },
          },
          {
            provide: DomainEventEmitterService,
            useValue: {
              emitEvents: emitEventsMock,
            },
          },
        ],
      }).compile();

      service = module.get<AdminFineService>(AdminFineService);

      await service.deleteFine('fine-id');

      expect(deleteFineMock).toHaveBeenCalledWith(new FineId('fine-id'));
      expect(emitEventsMock).toHaveBeenCalledWith([new DeleteFineEvent()]);
    });
  });
});
