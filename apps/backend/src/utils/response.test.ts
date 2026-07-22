import type { Response } from 'express';
import { HTTP_STATUS } from '@project-tracker/shared/constants';
import { sendSuccess, sendCreated, sendMessage, sendError } from './response';

function createMockResponse(): Response {
  const res = {
    status: jest.fn().mockReturnThis(),
    json: jest.fn(),
  };

  return res as unknown as Response;
}

describe('response helpers', () => {
  it('sendSuccess returns a success payload', () => {
    const res = createMockResponse();

    sendSuccess(res, { id: '1' });

    expect(res.status).toHaveBeenCalledWith(HTTP_STATUS.OK);
    expect(res.json).toHaveBeenCalledWith({
      success: true,
      data: { id: '1' },
    });
  });

  it('sendCreated returns a 201 response', () => {
    const res = createMockResponse();

    sendCreated(res, { id: '1' });

    expect(res.status).toHaveBeenCalledWith(HTTP_STATUS.CREATED);
    expect(res.json).toHaveBeenCalledWith({
      success: true,
      data: { id: '1' },
    });
  });

  it('sendMessage returns a message payload', () => {
    const res = createMockResponse();

    sendMessage(res, 'Done');

    expect(res.status).toHaveBeenCalledWith(HTTP_STATUS.OK);
    expect(res.json).toHaveBeenCalledWith({
      success: true,
      message: 'Done',
    });
  });

  it('sendError returns an error payload with details', () => {
    const res = createMockResponse();

    sendError(res, 'Invalid input', HTTP_STATUS.BAD_REQUEST, {
      email: ['Invalid email'],
    });

    expect(res.status).toHaveBeenCalledWith(HTTP_STATUS.BAD_REQUEST);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      error: 'Invalid input',
      details: { email: ['Invalid email'] },
    });
  });
});
