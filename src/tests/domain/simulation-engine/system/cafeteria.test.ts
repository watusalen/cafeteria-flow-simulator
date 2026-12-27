import { Cafeteria } from "@/domain/simulation-engine/system/cafeteria";
import { Student } from "@/domain/simulation-engine/system/student";

describe("Cafeteria", () => {
    let cafeteria: Cafeteria;
    let student1: Student;
    let student2: Student;

    beforeEach(() => {
        // LFI = 2, QAL = 1, LM = 1
        cafeteria = new Cafeteria(2, 1, 1);
        student1 = new Student(10, 2, 5);
        student2 = new Student(15, 3, 4);
    });

    describe("fluxo pela catraca", () => {
        it("move da fila externa para a catraca e devolve o tempo de registro", () => {
            cafeteria.addStudentToExternalQueue(student1);
            expect(cafeteria.moveStudentFromExternalQueueToTurnstile()).toBe(10);
            expect(cafeteria.hasSomeoneInTurnstile()).toBe(true);
        });

        it("recusa entrar na catraca quando ela está ocupada", () => {
            cafeteria.addStudentToExternalQueue(student1);
            cafeteria.moveStudentFromExternalQueueToTurnstile();
            cafeteria.addStudentToExternalQueue(student2);
            expect(() => cafeteria.moveStudentFromExternalQueueToTurnstile()).toThrow(
                "Não é possível adicionar um estudante a uma catraca que já está ocupada."
            );
        });

        it("recusa entrar na catraca quando ela está trancada", () => {
            cafeteria.addStudentToExternalQueue(student1);
            cafeteria.lockTheTurnstile();
            expect(() => cafeteria.moveStudentFromExternalQueueToTurnstile()).toThrow(
                "Não é possível adicionar um estudante a uma catraca que está trancada."
            );
        });

        it("passa da catraca para a fila interna", () => {
            cafeteria.addStudentToExternalQueue(student1);
            cafeteria.moveStudentFromExternalQueueToTurnstile();
            expect(cafeteria.moveStudentFromTurnstileToInternalQueue()).toBe(true);
            expect(cafeteria.checkInternalQueueSize()).toBe(1);
        });
    });

    describe("fluxo pelo atendimento e mesas", () => {
        it("passa da fila interna para o atendimento e do atendimento para a mesa", () => {
            cafeteria.addStudentToExternalQueue(student1);
            cafeteria.moveStudentFromExternalQueueToTurnstile();
            cafeteria.moveStudentFromTurnstileToInternalQueue();

            expect(cafeteria.moveStudentFromInternalQueueToService()).toBe(student1);
            expect(cafeteria.hasSomeoneInService()).toBe(true);
            expect(cafeteria.moveStudentFromServiceToTable()).toBe(student1);
            expect(cafeteria.checkManyStudentsAreInTable()).toBe(1);
        });

        it("não deixa ninguém sentar quando não há mesas livres", () => {
            cafeteria.addStudentToExternalQueue(student1);
            cafeteria.moveStudentFromExternalQueueToTurnstile();
            cafeteria.moveStudentFromTurnstileToInternalQueue();
            cafeteria.moveStudentFromInternalQueueToService();
            cafeteria.moveStudentFromServiceToTable();
            expect(cafeteria.hasTableAvaliable()).toBe(false);
        });

        it("remove o estudante da mesa ao sair", () => {
            cafeteria.addStudentToExternalQueue(student1);
            cafeteria.moveStudentFromExternalQueueToTurnstile();
            cafeteria.moveStudentFromTurnstileToInternalQueue();
            cafeteria.moveStudentFromInternalQueueToService();
            cafeteria.moveStudentFromServiceToTable();
            cafeteria.removeStudentFromCafeteria(student1);
            expect(cafeteria.checkManyStudentsAreInTable()).toBe(0);
        });
    });

    describe("predicados de decisão (usados pelos eventos)", () => {
        it("admite alguém na catraca só se há fila, catraca livre e destrancada e fila interna com espaço", () => {
            expect(cafeteria.canAdmitStudentToTurnstile()).toBe(false);
            cafeteria.addStudentToExternalQueue(student1);
            expect(cafeteria.canAdmitStudentToTurnstile()).toBe(true);
            cafeteria.lockTheTurnstile();
            expect(cafeteria.canAdmitStudentToTurnstile()).toBe(false);
        });

        it("não admite na catraca quando a fila interna está cheia", () => {
            const small = new Cafeteria(1, 1, 1);
            small.addStudentToExternalQueue(student1);
            small.moveStudentFromExternalQueueToTurnstile();
            small.moveStudentFromTurnstileToInternalQueue();
            small.addStudentToExternalQueue(student2);
            expect(small.canAdmitStudentToTurnstile()).toBe(false);
        });

        it("inicia atendimento só com alguém na fila interna, atendimento livre e mesa disponível", () => {
            expect(cafeteria.canStartService()).toBe(false);
            cafeteria.addStudentToExternalQueue(student1);
            cafeteria.moveStudentFromExternalQueueToTurnstile();
            cafeteria.moveStudentFromTurnstileToInternalQueue();
            expect(cafeteria.canStartService()).toBe(true);
            cafeteria.lockTheService();
            expect(cafeteria.canStartService()).toBe(false);
        });

        it("libera a catraca quando a fila interna tem espaço para QAL", () => {
            cafeteria.addStudentToExternalQueue(student1);
            cafeteria.moveStudentFromExternalQueueToTurnstile();
            cafeteria.moveStudentFromTurnstileToInternalQueue();
            cafeteria.addStudentToExternalQueue(student2);
            cafeteria.lockTheTurnstile();
            // QAL = 1: com 1 pessoa numa fila de 2 ainda há 1 vaga
            expect(cafeteria.canReleaseTurnstile()).toBe(true);
        });

        it("nunca exige mais vagas que a capacidade da fila interna (QAL > LFI não trava a catraca)", () => {
            const bigQal = new Cafeteria(1, 5, 1);
            bigQal.lockTheTurnstile();
            // Fila vazia: 1 vaga livre, que é o máximo possível com LFI = 1
            expect(bigQal.canReleaseTurnstile()).toBe(true);
        });

        it("não libera a catraca se ela já estiver destrancada", () => {
            expect(cafeteria.canReleaseTurnstile()).toBe(false);
        });
    });
});
