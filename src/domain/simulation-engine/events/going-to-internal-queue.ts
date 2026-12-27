import { Cafeteria } from "../system/cafeteria";
import { EventMachine } from "./event-machine";
import { Event } from "./event";
import { GoingToTurnstile } from "./going-to-turnstile";
import { LockTurnstile } from "./lock-turnstile";
import { GoingToService } from "./going-to-service";

/**
 * @class GoingToInternalQueue
 * @extends Event
 * @description Representa o evento de transição de um estudante da catraca para a fila interna.
 * Gerencia a movimentação do estudante, verifica condições para bloquear a catraca,
 * e agenda eventos subsequentes como ir para o atendimento ou permitir a entrada de mais alunos.
 */
export class GoingToInternalQueue extends Event {

    /**
     * @constructor
     * @param {number} timestamp - O momento em que o evento ocorre.
     * @param {Cafeteria} cafeteria - A instância da cafeteria onde o evento ocorre.
     * @param {EventMachine} machine - A máquina de eventos que gerencia este evento.
     * @description Inicializa uma nova instância da classe GoingToInternalQueue.
     */
    constructor(timestamp: number, cafeteria: Cafeteria, machine: EventMachine) {
        super(timestamp, cafeteria, machine);
    }

    /**
     * @public
     * @method processEvent
     * @description Processa o evento de transição para a fila interna.
     * Move o estudante da catraca para a fila interna, verifica se a fila interna atingiu o limite,
     * e agenda eventos subsequentes com base nas condições do sistema.
     */
    processEvent(): void {

        // Alteração do estado do sistema: move o estudante da catraca para a fila interna
        this.cafeteria.moveStudentFromTurnstileToInternalQueue();

        // Se a fila interna atingiu o limite máximo, agenda o bloqueio da catraca
        if (this.cafeteria.checkInternalQueueLimitRecheadMaximum()) {
            const scheduling01: Event = new LockTurnstile(this.getTimeStamp(), this.cafeteria, this.machine);
            this.machine.addEvent(scheduling01);
        }

        // Se o atendimento puder começar, agenda a ida para o atendimento
        if (this.cafeteria.canStartService()) {
            const scheduling02: Event = new GoingToService(this.getTimeStamp(), this.cafeteria, this.machine);
            this.machine.addEvent(scheduling02);
        }

        // Se a catraca puder receber alguém, agenda a ida para a catraca
        if (this.cafeteria.canAdmitStudentToTurnstile()) {
            const scheduling03: Event = new GoingToTurnstile(this.getTimeStamp(), this.cafeteria, this.machine);
            this.machine.addEvent(scheduling03);
        }
    }
}