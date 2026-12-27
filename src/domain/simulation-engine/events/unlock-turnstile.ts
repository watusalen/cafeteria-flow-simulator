import { Event } from "./event";
import { EventMachine } from "./event-machine";
import { Cafeteria } from "../system/cafeteria";
import { GoingToTurnstile } from "./going-to-turnstile";

/**
 * @class UnlockTurnstile
 * @extends Event
 * @description Representa o evento de desbloqueio da catraca no refeitório.
 * Gerencia o desbloqueio da catraca e agenda a ida de um estudante para a catraca, se aplicável.
 */
export class UnlockTurnstile extends Event {

    /**
     * @constructor
     * @param {number} timestamp - O momento em que o evento ocorre.
     * @param {Cafeteria} cafeteria - A instância da cafeteria onde o evento ocorre.
     * @param {EventMachine} machine - A máquina de eventos que gerencia este evento.
     * @description Inicializa uma nova instância da classe UnlockTurnstile.
     */
    constructor(timestamp: number, cafeteria: Cafeteria, machine: EventMachine) {
        super(timestamp, cafeteria, machine);
    }

    /**
     * @public
     * @method processEvent
     * @description Processa o evento de desbloqueio da catraca.
     * Desbloqueia a catraca e agenda a ida de um estudante para a catraca,
     * se houver estudantes na fila externa.
     */
    processEvent(): void {

        // Alteração do estado do sistema: desbloqueia a catraca
        // Pode ter sido agendado mais de uma vez: se a catraca já estiver destrancada, não faz nada
        if (!this.cafeteria.checkTurnstileLocked()) {
            return;
        }
        this.cafeteria.unlockTheTurnstile();

        // Se a catraca puder receber alguém, agenda a ida para a catraca
        if (this.cafeteria.canAdmitStudentToTurnstile()) {
            const scheduling: Event = new GoingToTurnstile(this.getTimeStamp(), this.cafeteria, this.machine);
            this.machine.addEvent(scheduling);
        }
    }
}