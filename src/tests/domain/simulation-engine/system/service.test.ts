import { Service } from "@/domain/simulation-engine/system/service";
import { Student } from "@/domain/simulation-engine/system/student";

describe("Service", () => {
    let service: Service;
    let student: Student;

    beforeEach(() => {
        service = new Service();
        student = new Student(10, 2, 5);
    });

    it("atende um estudante por vez", () => {
        service.addStudent(student);
        expect(service.hasSomeone()).toBe(true);
        expect(() => service.addStudent(student)).toThrow(
            "Não é possível adicionar um estudante a um serviço que já está ocupado."
        );
    });

    it("remove o estudante atendido e recusa remoção em serviço vazio", () => {
        service.addStudent(student);
        expect(service.removeStudent()).toBe(student);
        expect(service.hasSomeone()).toBe(false);
        expect(() => service.removeStudent()).toThrow(
            "Não é possível remover um estudante de um serviço que está vazio."
        );
    });

    it("tranca e destranca, recusando operações redundantes", () => {
        service.lock();
        expect(service.getLocked()).toBe(true);
        expect(() => service.lock()).toThrow();
        service.unlock();
        expect(service.getLocked()).toBe(false);
        expect(() => service.unlock()).toThrow();
    });
});
