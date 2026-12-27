import { Simulator } from "@/domain/simulation-engine/simulator/simulator";
import { Simulation } from "@/domain/data-management/Entities/simulation";
import { SimulationParameters } from "@/domain/data-management/Entities/simulation-parameters";

type Distribution = "normal" | "exp" | "uniform";

interface Overrides {
    internalQueueLimit?: number;
    tableLimit?: number;
    turnstileLimit?: number;
    studentCount?: number;
    serviceInterval?: number;
    arrivalDistribution?: Distribution;
}

function makeSimulation(overrides: Overrides = {}): Simulation {
    const parameters = new SimulationParameters(
        overrides.internalQueueLimit ?? 3,
        overrides.tableLimit ?? 2,
        10,
        10,
        20,
        overrides.turnstileLimit ?? 2,
        overrides.studentCount ?? 50,
        overrides.serviceInterval ?? 300,
        overrides.arrivalDistribution ?? "normal"
    );
    return new Simulation("sim-1", "Teste", parameters);
}

/** Roda a simulação e devolve o simulador, para inspecionar o estado final da cafeteria. */
function run(simulation: Simulation): Simulator {
    const simulator = new Simulator(simulation);
    simulator.startSimulation();
    return simulator;
}

/** Quantidade de estudantes que ainda estão em alguma etapa do fluxo ao fim da simulação. */
type CafeteriaLike = {
    getSizeOfExternalQueue(): number;
    checkInternalQueueSize(): number;
    checkManyStudentsAreInTable(): number;
    hasSomeoneInService(): boolean;
    hasSomeoneInTurnstile(): boolean;
};

function studentsLeftBehind(simulator: Simulator): number {
    const cafeteria = (simulator as unknown as { cafeteria: CafeteriaLike }).cafeteria;
    return cafeteria.getSizeOfExternalQueue()
        + cafeteria.checkInternalQueueSize()
        + cafeteria.checkManyStudentsAreInTable()
        + (cafeteria.hasSomeoneInService() ? 1 : 0)
        + (cafeteria.hasSomeoneInTurnstile() ? 1 : 0);
}

describe("Simulator", () => {
    let logSpy: jest.SpyInstance;

    beforeEach(() => {
        logSpy = jest.spyOn(console, "log").mockImplementation(() => {});
    });

    afterEach(() => {
        logSpy.mockRestore();
    });

    it.each<Distribution>(["normal", "exp", "uniform"])(
        "conclui a simulação com distribuição %s e gera resultados válidos",
        (distribution) => {
            const simulation = makeSimulation({ arrivalDistribution: distribution });
            run(simulation);

            const results = simulation.results!;
            expect(results).toBeDefined();
            expect(Number.isFinite(results.averageWaitTime)).toBe(true);
            expect(results.averageWaitTime).toBeGreaterThanOrEqual(0);
            expect(results.internalQueueSizeOverTime).toHaveLength(20);
            expect(results.externalQueueSizeOverTime).toHaveLength(20);
            expect(results.tableOccupancyOverTime).toHaveLength(20);
        }
    );

    it("não deixa estudantes presos quando QAL é maior que LFI (antes a catraca travava para sempre)", () => {
        const simulator = run(makeSimulation({ internalQueueLimit: 1, turnstileLimit: 3, studentCount: 30 }));
        expect(studentsLeftBehind(simulator)).toBe(0);
    });

    it.each([
        { internalQueueLimit: 1, tableLimit: 1, turnstileLimit: 1 },
        { internalQueueLimit: 4, tableLimit: 2, turnstileLimit: 3 },
        { internalQueueLimit: 2, tableLimit: 5, turnstileLimit: 1 },
    ])("atende todos os estudantes com parâmetros %o", (params) => {
        for (let k = 0; k < 5; k++) {
            const simulator = run(makeSimulation({ ...params, studentCount: 60 }));
            expect(studentsLeftBehind(simulator)).toBe(0);
        }
    });

    it("nunca ocupa mais mesas do que o limite", () => {
        const simulation = makeSimulation({ tableLimit: 2, studentCount: 80 });
        run(simulation);
        expect(simulation.results!.maxTableOccupancy).toBeLessThanOrEqual(2);
    });

    it("registra uma duração simulada positiva", () => {
        const simulation = makeSimulation();
        run(simulation);
        expect(simulation.results!.simulationDuration).toBeGreaterThan(0);
    });

    it("não emite logs de depuração", () => {
        run(makeSimulation({ studentCount: 10 }));
        expect(logSpy).not.toHaveBeenCalled();
    });
});
