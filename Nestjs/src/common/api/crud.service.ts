export interface CrudService<T, CreateDto, UpdateDto, IdType> {
  create(dto: CreateDto): Promise<T>;
  delete(id: IdType): Promise<void>;
  detail(id: IdType): Promise<T>;
  getAll(): Promise<T[]>;
  update(dto: UpdateDto): Promise<T>;
}
