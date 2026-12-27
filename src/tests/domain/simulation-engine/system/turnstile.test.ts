import { Turnstile } from "@/domain/simulation-engine/system/turnstile";
import { Student } from "@/domain/simulation-engine/system/student";

describe("Turnstile", () => {
    let turnstile: Turnstile;
    let student: Student;

    beforeEach(() => {
        turnstile = new Turnstile(1);
        student = new Student(10, 2, 5);
    });

    it("recebe um estudante e não aceita outro enquanto estiver ocupada", () => {
        turnstile.addStudent(student);
        expect(turnstile.hasSomeone()).toBe(true);
        expect(() => turnstile.addStudent(student)).toThrow(
            "Não é possível adicionar um estudante a uma catraca que já está ocupada."
        );
    });

    it("libera o estudante ao remover", () => {
        turnstile.addStudent(student);
        expect(turnstile.removeStudent()).toBe(student);
        expect(turnstile.hasSomeone()).toBe(false);
    });

    it("lança erro ao remover de catraca vazia", () => {
        expect(() => turnstile.removeStudent()).toThrow(
            "Não é possível remover um estudante de uma catraca que está vazia."
        );
    });

    it("tranca e destranca, recusando operações redundantes", () => {
        turnstile.lock();
        expect(turnstile.getLocked()).toBe(true);
        expect(() => turnstile.lock()).toThrow();
        turnstile.unlock();
        expect(turnstile.getLocked()).toBe(false);
        expect(() => turnstile.unlock()).toThrow();
    });

    it("retorna o limite configurado", () => {
        expect(turnstile.getTurnstileLimit()).toBe(1);
    });
});
