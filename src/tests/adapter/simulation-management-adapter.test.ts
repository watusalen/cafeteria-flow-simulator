import { SimulationRepositoryI } from "@/adapter/interfaces/simulation-repository-interface";
import { Simulation } from "@/domain/data-management/Entities/simulation";
import { SimulationParameters } from "@/domain/data-management/Entities/simulation-parameters";
import { SimulationManagementAdapter } from "@/adapter/simulation-management-adapter";

/** Repositório em memória para isolar o adaptador. */
class InMemorySimulationRepository implements SimulationRepositoryI {
  readonly items = new Map<string, Simulation>();

  async save(simulation: Simulation): Promise<void> {
    if (!simulation.id) simulation.id = "generated-id";
    this.items.set(simulation.id, simulation);
  }
  async getById(id: string): Promise<Simulation | null> {
    return this.items.get(id) ?? null;
  }
  async getAll(): Promise<Simulation[]> {
    return [...this.items.values()];
  }
  async delete(id: string): Promise<void> {
    this.items.delete(id);
  }
}

const makeParameters = () => new SimulationParameters(10, 10, 10, 10, 10, 10, 10, 10, "normal");

describe("SimulationManagementAdapter", () => {
  let repository: InMemorySimulationRepository;
  let adapter: SimulationManagementAdapter;
  let simulation: Simulation;

  beforeEach(() => {
    repository = new InMemorySimulationRepository();
    adapter = new SimulationManagementAdapter(repository);
    simulation = new Simulation("1", "Test Simulation", makeParameters());
  });

  it("cria uma simulação", async () => {
    const result = await adapter.createSimulation(simulation);
    expect(result).toEqual(simulation);
    expect(repository.items.get("1")).toBeDefined();
  });

  it("atualiza uma simulação existente", async () => {
    await repository.save(simulation);
    const changed = new Simulation("1", "Renomeada", makeParameters());
    await adapter.updateSimulation(changed);
    expect(repository.items.get("1")!.name).toBe("Renomeada");
  });

  it("lança erro ao atualizar uma simulação que não existe", async () => {
    await expect(adapter.updateSimulation(simulation)).rejects.toThrow("Simulation not found");
  });

  it("remove uma simulação", async () => {
    await repository.save(simulation);
    expect(await adapter.deleteSimulation("1")).toBe(true);
    expect(repository.items.has("1")).toBe(false);
  });

  it("lista todas as simulações", async () => {
    await repository.save(simulation);
    expect(await adapter.getAllSimulations()).toEqual([simulation]);
  });

  it("busca uma simulação pelo ID", async () => {
    expect(await adapter.getSimulation("1")).toBeUndefined();
    await repository.save(simulation);
    expect(await adapter.getSimulation("1")).toBe(simulation);
  });
});
