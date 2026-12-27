import { InternalQueue } from "@/domain/simulation-engine/system/internal-queue";
import { Student } from "@/domain/simulation-engine/system/student";

describe("InternalQueue", () => {
    let queue: InternalQueue;
    let student1: Student;
    let student2: Student;

    beforeEach(() => {
        queue = new InternalQueue(2);
        student1 = new Student(10, 2, 5);
        student2 = new Student(10, 2, 5);
    });

    it("mantém a ordem FIFO", () => {
        queue.addStudent(student1);
        queue.addStudent(student2);
        expect(queue.removeStudent()).toBe(student1);
        expect(queue.removeStudent()).toBe(student2);
    });

    it("informa tamanho, limite e se está cheia", () => {
        expect(queue.getInternalQueueLimit()).toBe(2);
        expect(queue.checkInternalQueueLimitRecheadMaximum()).toBe(false);
        queue.addStudent(student1);
        queue.addStudent(student2);
        expect(queue.checkSizeOfQueue()).toBe(2);
        expect(queue.checkInternalQueueLimitRecheadMaximum()).toBe(true);
    });

    it("recusa entrada quando está cheia", () => {
        queue.addStudent(student1);
        queue.addStudent(student2);
        expect(() => queue.addStudent(new Student(1, 1, 1))).toThrow(
            "Não é possível adicionar um estudante a uma fila interna que já está cheia."
        );
    });

    it("recusa remoção de fila vazia", () => {
        expect(() => queue.removeStudent()).toThrow(
            "Não é possível remover estudantes de uma fila que está vazia."
        );
    });
});
