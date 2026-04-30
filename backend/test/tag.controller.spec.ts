import { Request, Response } from 'express';
import { TagController } from '../src/controller/tag.controller';
import { TagRepository } from '../src/database/repository/tag.repository';
import { ids, invalidUuid, makeTag, sampleTagsList, makeCreateTagPayload, makeUpdateTagPayload, invalidHexColor } from './fixtures';

/**
 * Unit test for the TagController class.
 *
 * Typically, controllers are tested with integration tests rather than unit tests,
 * as integration tests are generally easier to write, understand, and better simulate real-world scenarios.
 * However, this example demonstrates how to mock dependencies to isolate and test controller logic
 * that interacts with external services.
 */
describe('TagController', () => {
  let tagController: TagController;
  let mockTagRepository: jest.Mocked<TagRepository>;
  let mockRequest: Partial<Request>;
  let mockResponse: Partial<Response>;

  beforeEach(() => {
    // Create mock repository
    mockTagRepository = jest.mocked({
      getAllTags: jest.fn(),
      getTagById: jest.fn(),
      getTagByName: jest.fn(),
      createTag: jest.fn(),
      updateTag: jest.fn(),
      deleteTag: jest.fn(),
    }) as unknown as jest.Mocked<TagRepository>;

    // Create controller instance with mock repository
    tagController = new TagController(mockTagRepository);

    // Setup mock request and response
    mockRequest = {};

    mockResponse = {
      json: jest.fn(),
      status: jest.fn().mockReturnThis(),
      send: jest.fn(),
    };
  });

  describe('getAllTags', () => {
    it('should return all tags', async () => {
      // Arrange
      (mockTagRepository.getAllTags as jest.Mock).mockResolvedValue(sampleTagsList);

      // Act
      await tagController.getAllTags(mockRequest as Request, mockResponse as Response);

      // Assert
      expect(mockTagRepository.getAllTags).toHaveBeenCalled();
      expect(mockResponse.json).toHaveBeenCalledWith(sampleTagsList);
    });

    it('should return 500 when repository throws', async () => {
      // Arrange
      (mockTagRepository.getAllTags as jest.Mock).mockRejectedValue(
        new Error('db down'),
      );

      // Act
      await tagController.getAllTags(
        mockRequest as Request,
        mockResponse as Response,
      );

      // Assert
      expect(mockTagRepository.getAllTags).toHaveBeenCalled();
      expect(mockResponse.status).toHaveBeenCalledWith(500);
      expect(mockResponse.json).toHaveBeenCalledWith({
        error: 'Failed to fetch tags',
      });
    });
  });

  describe('getTagById', () => {
    it('should return a tag when found', async () => {
      // Arrange
      const mockTag = makeTag({ id: ids.tag1, name: 'Conference', color: '#3B82F6' });
      mockRequest.params = { id: ids.tag1 };
      (mockTagRepository.getTagById as jest.Mock).mockResolvedValue(mockTag);

      // Act
      await tagController.getTagById(mockRequest as Request, mockResponse as Response);

      // Assert
      expect(mockTagRepository.getTagById).toHaveBeenCalledWith(ids.tag1, true);
      expect(mockResponse.json).toHaveBeenCalledWith(mockTag);
    });

    it('should return 404 when tag not found', async () => {
      // Arrange
  mockRequest.params = { id: ids.tag2 };
      (mockTagRepository.getTagById as jest.Mock).mockResolvedValue(null);

      // Act
      await tagController.getTagById(mockRequest as Request, mockResponse as Response);

      // Assert
      expect(mockResponse.status).toHaveBeenCalledWith(404);
      expect(mockResponse.json).toHaveBeenCalledWith({ error: 'Tag not found' });
    });

    it('should return 400 for invalid UUID', async () => {
      // Arrange
  mockRequest.params = { id: invalidUuid };

      // Act
      await tagController.getTagById(mockRequest as Request, mockResponse as Response);

      // Assert
      expect(mockResponse.status).toHaveBeenCalledWith(400);
      expect(mockResponse.json).toHaveBeenCalledWith(expect.objectContaining({ errors: expect.any(Array) }));
    });
  });

  describe('createTag', () => {
    it('should create a tag successfully', async () => {
      // Arrange
      const inputData = makeCreateTagPayload({ name: 'Workshop', color: '#22C55E' });
      const createdTag = makeTag({ id: ids.tag2, ...inputData, updatedAt: new Date() });

      mockRequest.body = inputData as any;
      (mockTagRepository.getTagByName as jest.Mock).mockResolvedValue(null);
      (mockTagRepository.createTag as jest.Mock).mockResolvedValue(createdTag);

      // Act
      await tagController.createTag(mockRequest as Request, mockResponse as Response);

      // Assert
      expect(mockTagRepository.getTagByName).toHaveBeenCalledWith('Workshop');
      expect(mockTagRepository.createTag).toHaveBeenCalledWith(inputData);
      expect(mockResponse.status).toHaveBeenCalledWith(201);
      expect(mockResponse.json).toHaveBeenCalledWith(createdTag);
    });

    it('should return 409 when tag name already exists', async () => {
      // Arrange
      const existingTag = makeTag({ id: ids.tag2, name: 'Duplicate', color: '#EF4444' });
      mockRequest.body = makeCreateTagPayload({ name: 'Duplicate', color: '#000000' });
      (mockTagRepository.getTagByName as jest.Mock).mockResolvedValue(existingTag);

      // Act
      await tagController.createTag(mockRequest as Request, mockResponse as Response);

      // Assert
      expect(mockResponse.status).toHaveBeenCalledWith(409);
      expect(mockResponse.json).toHaveBeenCalledWith({ error: 'Tag name already exists' });
    });

    it('should return 400 for invalid color format', async () => {
      // Arrange
  mockRequest.body = makeCreateTagPayload({ name: 'Test', color: invalidHexColor });

      // Act
      await tagController.createTag(mockRequest as Request, mockResponse as Response);

      // Assert
      expect(mockResponse.status).toHaveBeenCalledWith(400);
      expect(mockResponse.json).toHaveBeenCalledWith(expect.objectContaining({ errors: expect.any(Array) }));
    });

    it('should return 400 for missing name', async () => {
      // Arrange
  mockRequest.body = { color: '#FF0000' };

      // Act
      await tagController.createTag(mockRequest as Request, mockResponse as Response);

      // Assert
      expect(mockResponse.status).toHaveBeenCalledWith(400);
      expect(mockResponse.json).toHaveBeenCalledWith(expect.objectContaining({ errors: expect.any(Array) }));
    });
  });

  describe('updateTag', () => {
    it('should update a tag successfully', async () => {
      // Arrange
      const existingTag = makeTag({ id: ids.tag1, name: 'OldName', color: '#000000' });
      const updatedTag = makeTag({ ...existingTag, name: 'NewName', id: ids.tag1, updatedAt: new Date() });

      mockRequest.params = { id: ids.tag1 };
      mockRequest.body = makeUpdateTagPayload({ name: 'NewName' });

      (mockTagRepository.getTagById as jest.Mock).mockResolvedValue(existingTag);
      (mockTagRepository.getTagByName as jest.Mock).mockResolvedValue(null);
      (mockTagRepository.updateTag as jest.Mock).mockResolvedValue(updatedTag);

      // Act
      await tagController.updateTag(mockRequest as Request, mockResponse as Response);

      // Assert
      expect(mockTagRepository.getTagById).toHaveBeenCalledWith(ids.tag1, false);
      expect(mockTagRepository.updateTag).toHaveBeenCalledWith(ids.tag1, { name: 'NewName' });
      expect(mockResponse.json).toHaveBeenCalledWith(updatedTag);
    });

    it('should return 404 when tag to update not found', async () => {
      // Arrange
  mockRequest.params = { id: ids.tag2 };
  mockRequest.body = makeUpdateTagPayload({ name: 'NewName' });

      (mockTagRepository.getTagById as jest.Mock).mockResolvedValue(null);

      // Act
      await tagController.updateTag(mockRequest as Request, mockResponse as Response);

      // Assert
      expect(mockResponse.status).toHaveBeenCalledWith(404);
      expect(mockResponse.json).toHaveBeenCalledWith({ error: 'Tag not found' });
    });

    it('should return 409 when new name already exists', async () => {
      // Arrange
      const existingTag = makeTag({ id: ids.tag1, name: 'OldName', color: '#000000' });
      const duplicateTag = makeTag({ id: ids.tag2, name: 'DuplicateName', color: '#FF0000' });

      mockRequest.params = { id: ids.tag1 };
      mockRequest.body = makeUpdateTagPayload({ name: 'DuplicateName' });

      (mockTagRepository.getTagById as jest.Mock).mockResolvedValue(existingTag);
      (mockTagRepository.getTagByName as jest.Mock).mockResolvedValue(duplicateTag);

      // Act
      await tagController.updateTag(mockRequest as Request, mockResponse as Response);

      // Assert
      expect(mockResponse.status).toHaveBeenCalledWith(409);
      expect(mockResponse.json).toHaveBeenCalledWith({ error: 'Tag name already exists' });
    });

    it('should return 400 for invalid color in update', async () => {
      // Arrange
  mockRequest.params = { id: ids.tag1 };
  mockRequest.body = makeUpdateTagPayload({ color: invalidHexColor });

      // Act
      await tagController.updateTag(mockRequest as Request, mockResponse as Response);

      // Assert
      expect(mockResponse.status).toHaveBeenCalledWith(400);
      expect(mockResponse.json).toHaveBeenCalledWith(expect.objectContaining({ errors: expect.any(Array) }));
    });
  });

  describe('deleteTag', () => {
    it('should delete a tag successfully', async () => {
      // Arrange
      const existingTag = makeTag({ id: ids.tag1, name: 'ToDelete', color: '#000000' });
      mockRequest.params = { id: ids.tag1 };
      (mockTagRepository.getTagById as jest.Mock).mockResolvedValue(existingTag);
      (mockTagRepository.deleteTag as jest.Mock).mockResolvedValue(undefined);

      // Act
      await tagController.deleteTag(mockRequest as Request, mockResponse as Response);

      // Assert
      expect(mockTagRepository.getTagById).toHaveBeenCalledWith(ids.tag1, false);
      expect(mockTagRepository.deleteTag).toHaveBeenCalledWith(ids.tag1);
      expect(mockResponse.status).toHaveBeenCalledWith(204);
      expect(mockResponse.send).toHaveBeenCalled();
    });

    it('should return 404 when tag to delete not found', async () => {
      // Arrange
  mockRequest.params = { id: ids.tag2 };
      (mockTagRepository.getTagById as jest.Mock).mockResolvedValue(null);

      // Act
      await tagController.deleteTag(mockRequest as Request, mockResponse as Response);

      // Assert
      expect(mockResponse.status).toHaveBeenCalledWith(404);
      expect(mockResponse.json).toHaveBeenCalledWith({ error: 'Tag not found' });
    });

    it('should return 400 for invalid UUID', async () => {
      // Arrange
  mockRequest.params = { id: invalidUuid };

      // Act
      await tagController.deleteTag(mockRequest as Request, mockResponse as Response);

      // Assert
      expect(mockResponse.status).toHaveBeenCalledWith(400);
      expect(mockResponse.json).toHaveBeenCalledWith(expect.objectContaining({ errors: expect.any(Array) }));
    });
  });
});
