import { Simulation } from "@/domain/data-management/Entities/simulation";
import { EventMachine } from "../events/event-machine";
import { Cafeteria } from "../system/cafeteria";
import { Student } from "../system/student";
import { ExponentialRandom, GaussianRandom, RandomGeneratorI, UniformRandom } from "../util/random-generators";
import { StudentArrival } from "../events/student-arrival";
import { ObserveInternalQueue } from "../events/observe-internal-queue";
import { ObserveExternalQueue } from "../events/observe-external-queue";
import { ObserveTable } from "../events/observe-table";
import { SimulationResults } from "@/domain/data-management/Entities/simulation-results";
import { Event } from "../events/event";

/** Quantidade de observações de cada métrica por intervalo de chegadas (IAR). */
const OBSERVATIONS_PER_SERVICE_INTERVAL = 20;

/**
 * @class Simulator
 * @description Gerencia a simulação do fluxo de alunos no refeitório, configurando eventos,
 * inicializando a cafeteria e a máquina de eventos, e processando a simulação.
 */
export class Simulator {
    /**
     * @private
     * @property cafeteria
     * @type {Cafeteria}
     * @description Instância da cafeteria que representa o ambiente de simulação.
     */
    private cafeteria: Cafeteria;

    /**
     * @private
     * @property machine
     * @type {EventMachine}
     * @description Máquina de eventos que gerencia a ordem e o processamento dos eventos.
     */
    private machine: EventMachine;

    /**
     * @private
     * @property simulation
     * @type {Simulation}
     * @description Objeto de simulação que contém os parâmetros e resultados da simulação.
     */
    private simulation: Simulation;

    /**
     * @constructor
     * @param {Simulation} simulation - Objeto de simulação com os parâmetros da simulação.
     * @description Inicializa uma nova instância do Simulator, configurando a cafeteria,
     * a máquina de eventos e os eventos de chegada de alunos e observação.
     */
    constructor(simulation: Simulation) {
        this.simulation = simulation;
        this.cafeteria = new Cafeteria(
            this.simulation.parameters.internalQueueLimit,
            this.simulation.parameters.turnstileLimit,
            this.simulation.parameters.tableLimit
        );
        this.machine = new EventMachine();
        this.setUpStudentsArrival();
        this.configureExternalQueueObservation();
        this.configureInternalQueueObservation();
        this.configureTableOcupancyObservation();
    }

    /**
     * @private
     * @method configureExternalQueueObservation
     * @description Configura os eventos de observação da fila externa em intervalos regulares.
     */
    private configureExternalQueueObservation() {
        this.scheduleObservations((timestamp) => new ObserveExternalQueue(timestamp, this.cafeteria, this.machine));
    }

    /**
     * @private
     * @method scheduleObservations
     * @param {Function} createObservation - Fábrica do evento de observação para um dado instante.
     * @description Agenda OBSERVATIONS_PER_SERVICE_INTERVAL observações igualmente espaçadas
     * ao longo do intervalo de chegadas (IAR).
     */
    private scheduleObservations(createObservation: (timestamp: number) => Event): void {
        const interval = this.simulation.parameters.serviceInterval / OBSERVATIONS_PER_SERVICE_INTERVAL;
        for (let i = 1; i <= OBSERVATIONS_PER_SERVICE_INTERVAL; i++) {
            this.machine.addEvent(createObservation(i * interval));
        }
    }

    /**
     * @private
     * @method configureInternalQueueObservation
     * @description Configura os eventos de observação da fila interna em intervalos regulares.
     */
    private configureInternalQueueObservation() {
        this.scheduleObservations((timestamp) => new ObserveInternalQueue(timestamp, this.cafeteria, this.machine));
    }

    /**
     * @private
     * @method configureTableOcupancyObservation
     * @description Configura os eventos de observação da ocupação das mesas em intervalos regulares.
     */
    private configureTableOcupancyObservation() {
        this.scheduleObservations((timestamp) => new ObserveTable(timestamp, this.cafeteria, this.machine));
    }

    /**
     * @private
     * @method setUpStudentsArrival
     * @description Configura a chegada dos estudantes com base na distribuição de chegada especificada.
     */
    private setUpStudentsArrival(): void {
        let randomNumberGenerator: RandomGeneratorI;

        switch (this.simulation.parameters.arrivalDistribution) {
            case "normal":
                randomNumberGenerator = new GaussianRandom();
                break;
            case "uniform":
                randomNumberGenerator = new UniformRandom();
                break;
            case "exp":
                randomNumberGenerator = new ExponentialRandom();
                break;
            default:
                randomNumberGenerator = new UniformRandom();
                break;
        }

        for (let i = 0; i < this.simulation.parameters.studentCount; i++) {
            const registrationTime: number = randomNumberGenerator.next() * 2 * this.simulation.parameters.registrationTime;
            const tableTime: number = randomNumberGenerator.next() * 2 * this.simulation.parameters.tableTime;
            const attendedTime: number = randomNumberGenerator.next() * 2 * this.simulation.parameters.servingTime;
            const student = new Student(registrationTime, tableTime, attendedTime);
            const timestamp: number = randomNumberGenerator.next() * this.simulation.parameters.serviceInterval;
            const arrival = new StudentArrival(timestamp, this.cafeteria, this.machine, student);
            this.machine.addEvent(arrival);
        }
    }

    /**
     * @public
     * @method startSimulation
     * @description Inicia a simulação, processa os eventos e computa os resultados.
     */
    public startSimulation() {
        this.machine.processEvents();
        const results: SimulationResults = this.machine.getObservator().computeResults();
        results.simulationDuration = Math.floor(this.machine.getSimulationTime() * 100) / 100;
        this.simulation.results = results;
    }

    /**
     * @public
     * @method getSimulation
     * @returns {Simulation} - O objeto de simulação com os resultados.
     * @description Retorna o objeto de simulação que contém os parâmetros e resultados da simulação.
     */
    public getSimulation(): Simulation {
        return this.simulation;
    }
}