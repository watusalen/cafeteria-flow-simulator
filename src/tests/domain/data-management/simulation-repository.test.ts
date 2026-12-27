import { SimulationRepository } from "@/domain/data-management/simulation-repository";
import { Simulation } from "@/domain/data-management/Entities/simulation";
import { SimulationParameters } from "@/domain/data-management/Entities/simulation-parameters";

const makeSimulation = (name = "Teste") =>
  new Simulation("", name, new SimulationParameters(10, 10, 10, 10, 10, 10, 10, 10, "normal"));

describe("SimulationRepository (localStorage)", () => {
  let repository: SimulationRepository;

  beforeEach(() => {
    localStorage.clear();
    repository = new SimulationRepository();
  });

  it("gera um ID ao salvar uma simulação nova", async () => {
    const simulation = makeSimulation();
    await repository.save(simulation);
    expect(simulation.id).toBeTruthy();
    expect(await repository.getById(simulation.id)).not.toBeNull();
  });

  it("mantém o mesmo ID ao salvar uma simulação que já existe", async () => {
    const simulation = makeSimulation();
    await repository.save(simulation);
    const originalId = simulation.id;

    simulation.name = "Editada";
    await repository.save(simulation);

    expect(simulation.id).toBe(originalId);
    expect(await repository.getAll()).toHaveLength(1);
    expect((await repository.getById(originalId))!.name).toBe("Editada");
  });

  it("remove uma simulação pelo ID", async () => {
    const simulation = makeSimulation();
    await repository.save(simulation);
    await repository.delete(simulation.id);
    expect(await repository.getById(simulation.id)).toBeNull();
  });
});
