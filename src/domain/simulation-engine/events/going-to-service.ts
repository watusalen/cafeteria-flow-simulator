import { Cafeteria } from "../system/cafeteria";
import { EventMachine } from "./event-machine";
import { Event } from "./event";
import { UnlockTurnstile } from "./unlock-turnstile";
import { GoingToTable } from "./going-to-table";
import { Student } from "../system/student";

/**
 * @class GoingToService
 * @extends Event
 * @description Representa o evento de transição de um estudante da fila interna para o atendimento.
 * Gerencia a movimentação do estudante, verifica condições para desbloquear a catraca,
 * e agenda o evento de ida para a mesa após o atendimento.
 */
export class GoingToService extends Event {

    /**
     * @constructor
     * @param {number} timestamp - O momento em que o evento ocorre.
     * @param {Cafeteria} cafeteria - A instância da cafeteria onde o evento ocorre.
     * @param {EventMachine} machine - A máquina de eventos que gerencia este evento.
     * @description Inicializa uma nova instância da classe GoingToService.
     */
    constructor(timestamp: number, cafeteria: Cafeteria, machine: EventMachine) {
        super(timestamp, cafeteria, machine);
    }

    /**
     * @public
     * @method processEvent
     * @description Processa o evento de transição para o atendimento.
     * Move o estudante da fila interna para o atendimento, verifica se a fila interna tem espaço suficiente
     * para desbloquear a catraca, agenda o evento de ida para a mesa após o atendimento, e registra o tempo de espera.
     */
    processEvent(): void {

        // Só inicia o atendimento se o primeiro da fila interna puder ser atendido agora
        if (!this.cafeteria.canStartService()) {
            return;
        }

        // Alteração do estado do sistema: move o estudante da fila interna para o atendimento
        const student: Student = this.cafeteria.moveStudentFromInternalQueueToService();
        const serviceStart: number = this.getTimeStamp();
        const serviceEnd: number = serviceStart + student.getAttendedTime();
        // O momento de atendimento é o início do serviço, para que o tempo de espera seja
        // a diferença entre a chegada e o início (e não inclua o tempo de atendimento).
        student.setServiceMoment(serviceStart);

        // Se a fila interna tiver espaço suficiente para liberar a catraca, agenda o desbloqueio
        if (this.cafeteria.canReleaseTurnstile()) {
            this.machine.addEvent(new UnlockTurnstile(serviceStart, this.cafeteria, this.machine));
        }

        // Agenda o evento de ida para a mesa ao fim do atendimento
        this.machine.addEvent(new GoingToTable(serviceEnd, this.cafeteria, this.machine));

        // Observações: registra o tempo de espera e o atendimento do estudante
        this.machine.getObservator().observeWaitingTime(student.getTimeToServe());
        this.machine.getObservator().observeStudentServed();
    }
}