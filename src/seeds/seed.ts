import 'reflect-metadata';
import dataSource from '../data-source';
import { User } from '../users/entities/user.entity';
import { Post } from '../posts/entities/post.entity';
import { Tag } from '../tags/entities/tag.entity';

async function run(): Promise<void> {
  await dataSource.initialize();
  const { faker } = await import('@faker-js/faker');

  try {
    await dataSource.query(
      'TRUNCATE TABLE "post_tags", "posts", "tags", "users" RESTART IDENTITY CASCADE',
    );

    const userRepository = dataSource.getRepository(User);
    const tagRepository = dataSource.getRepository(Tag);
    const postRepository = dataSource.getRepository(Post);

    const users = Array.from({ length: 20 }, (_, index) => {
      const name = faker.person.fullName();
      const safeEmail = `${index}_${faker.internet.email({ firstName: name.split(' ')[0] })}`;

      return userRepository.create({
        email: safeEmail,
        name,
      });
    });

    await userRepository.save(users);

    const tagNameSet = new Set<string>();
    while (tagNameSet.size < 10) {
      tagNameSet.add(faker.word.noun().toLowerCase());
    }
    const tagNames = Array.from(tagNameSet);
    const tags = await tagRepository.save(
      tagNames.map((name) => tagRepository.create({ name })),
    );

    const posts = Array.from({ length: 30 }, () => {
      const user = faker.helpers.arrayElement(users);
      const tagCount = faker.number.int({ min: 1, max: 3 });
      const selectedTags = faker.helpers.arrayElements(tags, tagCount);

      return postRepository.create({
        title: faker.lorem.sentence({ min: 3, max: 6 }),
        content: faker.lorem.paragraph(),
        user,
        userId: user.id,
        tags: selectedTags,
      });
    });

    await postRepository.save(posts);

    console.log(
      `Seeded ${users.length} users, ${tags.length} tags, ${posts.length} posts.`,
    );
  } finally {
    await dataSource.destroy();
  }
}

run().catch((error) => {
  console.error('Seed failed:', error);
  process.exit(1);
});
