import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';

import { Post } from './entities/post.entity';
import { User } from '../users/entities/user.entity';
import { Tag } from '../tags/entities/tag.entity';
import { CreatePostDto } from './dto/create-post.dto';
import { UpdatePostDto } from './dto/update-post.dto';

@Injectable()
export class PostsService {
  constructor(
    @InjectRepository(Post)
    private readonly postRepository: Repository<Post>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(Tag)
    private readonly tagRepository: Repository<Tag>,
  ) {}

  async create(createPostDto: CreatePostDto): Promise<Post> {
    const user = await this.userRepository.findOneBy({
      id: createPostDto.userId,
    });

    if (!user) {
      throw new NotFoundException(
        `User with ${createPostDto.userId} not found`,
      );
    }

    const post = this.postRepository.create({
      title: createPostDto.title,
      content: createPostDto.content,
      user,
    });

    if (createPostDto.tagIds?.length) {
      post.tags = await this.tagRepository.findBy({
        id: In(createPostDto.tagIds),
      });
    }

    return await this.postRepository.save(post);
  }

  async findAll(): Promise<Post[]> {
    return await this.postRepository.find({ relations: ['user', 'tags'] });
  }

  async update(id: number, updatePostDto: UpdatePostDto): Promise<Post> {
    const post = await this.postRepository.findOne({
      where: { id },
      relations: ['tags'],
    });

    if (!post) {
      throw new NotFoundException(`Post with ${id} not found`);
    }

    if (updatePostDto.userId) {
      const user = await this.userRepository.findOneBy({
        id: updatePostDto.userId,
      });

      if (!user) {
        throw new NotFoundException(
          `User with ${updatePostDto.userId} not found`,
        );
      }

      post.user = user;
    }

    if (updatePostDto.title !== undefined) {
      post.title = updatePostDto.title;
    }

    if (updatePostDto.content !== undefined) {
      post.content = updatePostDto.content;
    }

    if (updatePostDto.tagIds) {
      post.tags = await this.tagRepository.findBy({
        id: In(updatePostDto.tagIds),
      });
    }

    return await this.postRepository.save(post);
  }

  async remove(id: number): Promise<{ message: string }> {
    const post = await this.postRepository.findOneBy({ id });

    if (!post) {
      throw new NotFoundException(`Post with ${id} not found`);
    }

    await this.postRepository.remove(post);

    return { message: 'delete complete!' };
  }
}
