import { ExternalQueue } from "@/domain/simulation-engine/system/external-queue";
import { Student } from "@/domain/simulation-engine/system/student";

describe("ExternalQueue", () => {
    let queue: ExternalQueue;
    let student1: Student;
    let student2: Student;

    beforeEach(() => {
        queue = new ExternalQueue();
        student1 = new Student(10, 2, 5);
        student2 = new Student(10, 2, 5);
    });

    it("começa vazia e conta os estudantes adicionados", () => {
        expect(queue.getStudent()).toBe(0);
        queue.addStudent(student1);
        queue.addStudent(student2);
        expect(queue.getStudent()).toBe(2);
    });

    it("remove na ordem de chegada (FIFO)", () => {
        queue.addStudent(student1);
        queue.addStudent(student2);
        expect(queue.removeStudent()).toBe(student1);
        expect(queue.getStudent()).toBe(1);
    });

    it("recusa remoção de fila vazia", () => {
        expect(() => queue.removeStudent()).toThrow(
            "Não é possível remover estudantes de uma fila que está vazia."
        );
    });
});
