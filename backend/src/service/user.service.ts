import { Inject, Provide } from "@midwayjs/core";
import type { UserWithToken } from "../interface";
import { CourseRepository } from "../repository/course.repository";

@Provide()
export class UserService {
  @Inject()
  courseRepository: CourseRepository;

  register(
    username: string,
    password: string,
    campus: string,
    phone: string,
  ): UserWithToken {
    return this.courseRepository.createUser(username, password, campus, phone);
  }

  login(username: string, password: string): UserWithToken {
    return this.courseRepository.loginUser(username, password);
  }

  findByToken(token: string) {
    return this.courseRepository.findUserByToken(token);
  }

  findById(id: number) {
    return this.courseRepository.findUserById(id);
  }
}
