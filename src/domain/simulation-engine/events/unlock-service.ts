import { Event } from "./event";
import { EventMachine } from "./event-machine";
import { Cafeteria } from "../system/cafeteria";
import { GoingToService } from "./going-to-service";

/**
 * @class UnlockService
 * @extends Event
 * @description Representa o evento de desbloqueio do serviço de atendimento no refeitório.
 * Gerencia o desbloqueio do serviço e agenda a ida de um estudante para o atendimento, se aplicável.
 */
export class UnlockService extends Event {

    /**
     * @constructor
     * @param {number} timestamp - O momento em que o evento ocorre.
     * @param {Cafeteria} cafeteria - A instância da cafeteria onde o evento ocorre.
     * @param {EventMachine} machine - A máquina de eventos que gerencia este evento.
     * @description Inicializa uma nova instância da classe UnlockService.
     */
    constructor(timestamp: number, cafeteria: Cafeteria, machine: EventMachine) {
        super(timestamp, cafeteria, machine);
    }

    /**
     * @public
     * @method processEvent
     * @description Processa o evento de desbloqueio do serviço.
     * Desbloqueia o serviço de atendimento e agenda a ida de um estudante para o atendimento,
     * se houver estudantes na fila interna.
     */
    processEvent(): void {

        // Alteração do estado do sistema: desbloqueia o serviço
        // Pode ter sido agendado mais de uma vez: se o atendimento já estiver destrancado, não faz nada
        if (!this.cafeteria.checkServiceLocked()) {
            return;
        }
        this.cafeteria.unlockTheService();

        // Se o atendimento puder começar, agenda a ida para o atendimento
        if (this.cafeteria.canStartService()) {
            const scheduling: Event = new GoingToService(this.getTimeStamp(), this.cafeteria, this.machine);
            this.machine.addEvent(scheduling);
        }
    }
}