import { Table } from "@/domain/simulation-engine/system/table";
import { Student } from "@/domain/simulation-engine/system/student";

describe("Table", () => {
    let table: Table;
    let student1: Student;
    let student2: Student;

    beforeEach(() => {
        table = new Table(1);
        student1 = new Student(10, 2, 5);
        student2 = new Student(10, 2, 5);
    });

    it("informa o limite e a ocupação", () => {
        expect(table.getTableLimit()).toBe(1);
        expect(table.checkManyStudentsAreInTable()).toBe(0);
        table.addStudent(student1);
        expect(table.checkManyStudentsAreInTable()).toBe(1);
    });

    it("não aceita mais estudantes que o limite de mesas", () => {
        table.addStudent(student1);
        expect(() => table.addStudent(student2)).toThrow(
            "Não é possível adicionar um estudante no serviço porque todas as mesas estão ocupadas."
        );
    });

    it("remove um estudante específico", () => {
        table.addStudent(student1);
        table.removeStudent(student1);
        expect(table.checkManyStudentsAreInTable()).toBe(0);
    });

    it("lança erro ao remover um estudante que não está na mesa", () => {
        expect(() => table.removeStudent(student1)).toThrow("O estudante não existe.");
    });
});
