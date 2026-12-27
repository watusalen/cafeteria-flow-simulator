import { SimulatorI } from "@/adapter/interfaces/simulator-interface";
import { Simulation } from "@/domain/data-management/Entities/simulation";
import { Simulator } from "./simulator";

/**
 * Implementação do simulador baseada no motor de eventos.
 * A simulação roda de forma síncrona; erros são reportados via onError
 * em vez de propagar para quem chamou.
 */
export class SystemSimulator implements SimulatorI {
    startSimulation(
        simulation: Simulation,
        onProgressUpdate: (progress: number) => void,
        onError: (error: Error) => void
    ): () => void {
        try {
            new Simulator(simulation).startSimulation();
        } catch (error) {
            onError(error instanceof Error ? error : new Error("Falha na simulação."));
            return () => { };
        }
        onProgressUpdate(100);
        // A execução é síncrona, então não há nada a cancelar.
        return () => { };
    }
}
