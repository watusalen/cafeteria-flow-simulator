import { Student } from "@/domain/simulation-engine/system/student";

describe("Student", () => {
    let student: Student;

    beforeEach(() => {
        student = new Student(10, 20, 30);
    });

    it("guarda os tempos de registro, mesa e atendimento", () => {
        expect(student.getRegistrationTime()).toBe(10);
        expect(student.getTableTime()).toBe(20);
        expect(student.getAttendedTime()).toBe(30);
    });

    it("define e retorna o momento de chegada e de atendimento", () => {
        student.setArrivalMoment(100);
        student.setServiceMoment(150);
        expect(student.getArrivalMoment()).toBe(100);
        expect(student.getServiceMoment()).toBe(150);
    });

    it("calcula o tempo de espera como atendimento menos chegada", () => {
        student.setArrivalMoment(100);
        student.setServiceMoment(150);
        expect(student.getTimeToServe()).toBe(50);
    });

    it("aceita chegada no instante 0 (valor falsy, mas válido)", () => {
        student.setArrivalMoment(0);
        student.setServiceMoment(12);
        expect(student.getArrivalMoment()).toBe(0);
        expect(student.getTimeToServe()).toBe(12);
    });

    it("lança erro ao ler momentos não definidos", () => {
        expect(() => student.getArrivalMoment()).toThrow("O momento de chegada do estudante não foi definido.");
        expect(() => student.getServiceMoment()).toThrow("O momento de atendimento do estudante não foi definido.");
        expect(() => student.getTimeToServe()).toThrow(
            "Os momentos de chegada e atendimento devem ser definidos antes de calcular o tempo de atendimento."
        );
    });
});
