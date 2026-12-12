import type {
  Model,
  PopulateOptions,
  ProjectionType,
  QueryOptions,
  UpdateQuery,
} from "mongoose";

// Filter type شغال مع Mongoose 8 و 9
type Filter<T> = Parameters<Model<T>["findOne"]>[0];

interface FindOptions<T> {
  projection?: ProjectionType<T>;
  populate?: PopulateOptions | PopulateOptions[] | string;
  sort?: Record<string, 1 | -1>;
  skip?: number;
  limit?: number;
  lean?: boolean;
}

export abstract class DBRepository<T> {
  constructor(protected readonly model: Model<T>) {}

  create = async ({ data }: { data: Partial<T> }) => {
    return this.model.create(data);
  };

  findOne = async ({
    filter,
    options = {},
  }: {
    filter: Filter<T>;
    options?: FindOptions<T>;
  }) => {
    const query = this.model.findOne(filter, options.projection);
    if (options.populate) query.populate(options.populate as any);
    return query.exec();
  };

  find = async ({
    filter,
    options = {},
  }: { filter?: Filter<T>; options?: FindOptions<T> } = {}) => {
    const query = this.model.find(filter ?? {}, options.projection);
    if (options.sort) query.sort(options.sort);
    if (options.skip) query.skip(options.skip);
    if (options.limit) query.limit(options.limit);
    if (options.populate) query.populate(options.populate as any);
    return query.exec();
  };

  findById = async ({
    id,
    options = {},
  }: {
    id: unknown;
    options?: FindOptions<T>;
  }) => {
    const query = this.model.findById(id, options.projection);
    if (options.populate) query.populate(options.populate as any);
    return query.exec();
  };

  findByIdAndUpdate = async ({
    id,
    update,
    options = {},
  }: {
    id: unknown;
    update: UpdateQuery<T>;
    options?: QueryOptions<T>;
  }) => {
    return this.model
      .findByIdAndUpdate(id, update, {
        new: true,
        runValidators: true,
        ...options,
      })
      .exec();
  };

  findOneAndUpdate = async ({
    filter,
    update,
    options = {},
  }: {
    filter: Filter<T>;
    update: UpdateQuery<T>;
    options?: QueryOptions<T>;
  }) => {
    return this.model
      .findOneAndUpdate(filter, update, {
        new: true,
        runValidators: true,
        ...options,
      })
      .exec();
  };

  deleteOne = async ({ filter }: { filter: Filter<T> }) => {
    return this.model.deleteOne(filter).exec();
  };
}
