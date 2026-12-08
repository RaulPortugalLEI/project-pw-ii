"use strict";

class EventElement {
    #name; // Nome privado para proteger o elemento

    constructor(name){
        this.name = name;
    }

    // Retorna o Nome caso solicitado
    get name() {return this.#name;} 
    
    // Insere um novo nome ao Elemento
    set name(newName) {
        const nameSub = String(newName ?? "").trim();
        if (nameSub === "") throw new Error("Nome do Elemento não pode ser vazio, nem undefined.");
        this.#name = nameSub;
    }

    // Verifica se o Nome é igual ao de outro elemento para verificar
    // múltiplas instâncias de um elemento existente, não prejudicando
    // os outros tipos de elementos entre si
    equals(element){
        return element instanceof this.constructor && // Se for do mesmo tipo
        this.#name.toLowerCase() === element.name.toLowerCase(); // Se tiver o mesmo Nome
    }

    toString() {return this.#name;}
}

class EventDate extends EventElement{
    
    constructor(dateInput){
        super(dateInput);
    }

    // Override do Setter para verificação individual da Data
    set name(newDate) {
        const dateText = String(newDate ?? "").trim();

        // Utilização de REGEX para testar o input da data do Evento
        if(!/^\d{4}-\d{2}-\d{2}$/.test(dateText)){
            throw new Error("A data tem de ser introduzida no formato Ano-Mês-Dia.");
        }

        // Desconstrução da Data do Evento para ser efetivar a variável
        // « Date », verificando se é uma Data efetivamente introduzida
        const [year, month, day] = dateText.split("-").map(Number);
        const date = new Date(year, month - 1, day);
        const isReal = date.getFullYear() === year &&
                       date.getMonth() + 1 === month &&
                       date.getDate() === day;

        // Utilização da constante isReal para verificar se a Data
        // é aceite na formatação para facilitar o uso
        if(!isReal) {
            throw new Error(`"${dateText}" não é uma data aceite.`)
        }

        super.name = dateText;
    }

    // Override do Getter para que não retorne undefined
    get name() {return super.name;}

    // Concretização da Data após o set efetivo, já verificado anteriormente
    // no mesmo Setter
    get date(){

        const [year, month, day] = this.name.split("-").map(Number);
        return new Date(year, month - 1 , day);

    }
}

class EventPeriod extends EventElement {

    // Mapa privado estático dos tempos para simplificar o uso a duas variáveis
    static #TIMEMAP = {
        "09:00 - 13:00": "Manhã",
        "14:00 - 18:00": "Tarde",
    };

    constructor(time){
        super(time);
    }

    // Override do Getter para que não retorne undefined
    get name() {return super.name;}

    // Override do Setter para verificar individualmente se o Período
    // de tempo é válido de acordo com o apresentado
    set name(newPeriod){
        const periodText = String(newPeriod ?? "").replace(/\s+/g, "");

        // Confirmação apenas para verificar se o período introduzido
        // é de facto um dos disponíveis, para eventual debug
        const confirmation = Object.keys(EventPeriod.#TIMEMAP)
                                   .find(key => key.replace(/\s+/g, "") === periodText);

        if (!confirmation) {
            throw new Error(`"Período Inválido. Permitidos: ${Object.keys(EventPeriod.#TIMEMAP).join(", ")}"`);
        }

        super.name = confirmation;
    }

    // Getter das horas para comparar futuramente á esquematização
    get hours() {return Period.#TIMEMAP[this.name];}

    // Getter apenas para retornar as possibilidades de Período
    static get allowed() {return Object.keys(Period.#TIMEMAP);}

    toString() {return `${this.name} (${this.hours})`;}

}

class EventTask extends EventElement {

    #minimumPeople;

    constructor(name, minimumPeople = 0){
        super(name);
        this.minimumPeople = minimumPeople;
    }

    get minimumPeople() {return this.#minimumPeople};

    // Setter, verifica se o número de pessoas é válido
    set minimumPeople(number){ 

        const numberPeople = Number(number);

        if(!Number.isInteger(numberPeople)){
            throw new Error("Número de Pessoas tem de ser um valor inteiro.");
        }

        if(numberPeople < 0){
            throw new Error("Número de Pessoas não pode ser negativo.")
        }

        this.#minimumPeople = numberPeople;

    }

    // Para facilitar a alteração dos estados das Tarefas caso o
    // número de pessoas seja completado
    isComplete(count){
        return count >= this.#minimumPeople;
    }

}

class EventPerson extends EventElement{

    // Número máximo de caractéres para o nome da Pessoa
    static MAX_NAME_LENGHT = 20;

    constructor(name){
        super(name);
    }

    // Override do Getter para que não retorne undefined
    get name() {return super.name;}

    // Override do Setter para verificar, juntamente a retirar espaços
    // desnecessários a validade do nome da Pessoa introduzido
    set name(newName) {
        
        const nameText = String(newName ?? "").trim().replace(/\s+/g, "");

        if(nameText.length > EventPerson.MAX_NAME_LENGHT){
            throw new Error("O nome ultrapassa o limite de 30 caractéres.");
        }

        super.name = nameText;

    }

}

class EventRestriction {

    #date; #period; #task; #person;

    constructor(date = null, period = null, task = null, person = null){
        this.#date = EventRestriction.#check(date, EventDate, "EventDate");
        this.#period = EventRestriction.#check(period, EventPeriod, "EventPeriod");
        this.#task = EventRestriction.#check(task, EventTask, "EventTask");
        this.#person = EventRestriction.#check(person, EventPerson, "EventPerson");
    }

    /** 
     * Verifica se o Elemento introduzido é do tipo correto assim como
     * se o campo não contém elemento, para melhor tratamento dos dados
    */
    static #check(element, elementType, elementField){
        if(element === null || element === undefined) return null;
        if(!(element instanceof elementType)){
            throw new Error(`Restrição ${elementField} tem de ser do tipo ${elementType.name}.`);
        }
        return element;
    }

    get date() {return this.#date;}
    get period() {return this.#period;}
    get task() {return this.#task;}
    get person() {return this.#person;}

    /**
     * Função privada que testa se a Restrição tem parâmetros
     * em comum para facilitas a interface, um campo vazio
     * é tratado como um Joker, é sempre comum
     */
    static #matches(element, otherElement){
        return element === null || (otherElement != null && element.equals(other));
    }

    /**
     * Função para saber se determinada Restrição se aplica
     * a Elementos especificos, para ajudar na interface
     */
    appliesTo(date, period, task, person){
        return EventRestriction.#matches(this.#date, date) &&
               EventRestriction.#matches(this.#period, period) &&
               EventRestriction.#matches(this.#task, task) &&
               EventRestriction.#matches(this.#person, person);
    }

    static #sameElement(element, otherElement){
        return (element === null || otherElement === null) ||
               (element !== null && otherElement !== null && element.equals(otherElement));
    }

    equalRestriction(otherElement){
        return otherElement instanceof EventRestriction &&
               EventRestriction.#sameElement(this.#date, otherElement.date) &&
               EventRestriction.#sameElement(this.#period, otherElement.period) &&
               EventRestriction.#sameElement(this.#task, otherElement.task) &&
               EventRestriction.#sameElement(this.#person, otherElement.person);
    }

    toString() {
        const show = (elementData) => (elementData ? elementData.name : "any");
        return `${show(this.#date)} | ${show(this.#period)} | ${show(this.#task)} | ${show(this.#person)}`;
    }

}

class EventAssignment {

    #date; #period; #task; #person;

    constructor(date, period, task, person){
        
        EventAssignment.#check(date, EventDate, "data");
        EventAssignment.#check(period, EventPeriod, "período");
        EventAssignment.#check(task, EventTask, "tarefa");
        EventAssignment.#check(person, EventPerson, "pessoa");

        this.#date = date;
        this.#period = period;
        this.#task = task;
        this.#person = person;

    }

    /** 
     * Verifica se o Elemento introduzido é do tipo correto
     * para melhor tratamento dos dados
    */
    static #check(element, elementType, elementField){
        if(!(element instanceof elementType)){
            throw new Error(`Elemento ${elementField} tem de ser um/a ${elementType.name}.`);
        }
    }

    get date() {return this.#date;}
    get period() {return this.#period;}
    get task() {return this.#task;}
    get person() {return this.#person;}

    equals(otherAssignment){
        return otherAssignment instanceof EventAssignment &&
               this.#date === otherAssignment.date &&
               this.#period === otherAssignment.period &&
               this.#task === otherAssignment.task &&
               this.#person === otherAssignment.person;
    }

    involves(assignemntElement){
        return this.#date === assignemntElement ||
               this.#period === assignemntElement ||
               this.#task === assignemntElement ||
               this.#person === assignemntElement;
    }

    toString(){
        return `${this.#date.name} | ${this.#period.name} | ${this.#task.name} | ${this.#person.name}`
    }

}

class EventPlan extends EventElement{

    #dates = [];
    #periods = [];
    #tasks = [];
    #people = [];
    #restrictions = [];
    #assignments = [];

    constructor(eventName){
        super(eventName);
    }

    get dates() {return [...this.#dates];}
    get periods() {return [...this.#periods];}
    get tasks() {return [...this.#tasks];}
    get people() {return [...this.#people];}
    get restrictions() {return [...this.#restrictions];}
    get assignments() {return [...this.#assignments];}

    static #addToList(list, element, elementType, elementField){
        if(!(element instanceof elementType)){
            throw new Error(`Elemento ${elementField} tem de ser um/a ${elementType.name}.`);
        }

        if(list.some(search => search.equals(element))){
            throw new Error(`${elementField} | "${element}" já existe na lista de ${elementType}s.`);
        }

        list.push(element);
        return element;
    }

    addDate(date){return EventPlan.#addToList(this.#dates, date, EventDate, "Data")};
    addPeriod(period){return EventPlan.#addToList(this.#periods, period, EventPeriod, "Período")};
    addTask(task){return EventPlan.#addToList(this.#tasks, task, EventTask, "Tarefa")};
    addPerson(person){return EventPlan.#addToList(this.#people, person, EventPerson, "Pessoa")};
    addRestriction(restriction){ 
        EventPlan.#addToList(this.#restrictions, restriction, EventRestriction, "Restrição");
        this.#assignments = this.#assignments.filter(applied => !restriction.appliesTo(applied.date, applied.period, applied.task, applied.person));
        return restriction;
    }

    removeDate(date){
        this.#dates = this.#dates.filter(updatedDates => updatedDates !== date);
        this.#restrictions = this.#restrictions.filter(updatedRestrictions => updatedRestrictions !== date);
        this.#assignments = this.#assignments.filter(updatedAssignments => updatedAssignments !== date);
    }
    removePeriod(period){
        this.#periods = this.#periods.filter(updatedPeriods => updatedPeriods !== period);
        this.#restrictions = this.#restrictions.filter(updatedRestrictions => updatedRestrictions !== period);
        this.#assignments = this.#assignments.filter(updatedAssignments => updatedAssignments !== period);
    }
    removeTask(task){
        this.#tasks = this.#tasks.filter(updatedTasks => updatedTasks !== task);
        this.#restrictions = this.#restrictions.filter(updatedRestrictions => updatedRestrictions !== task);
        this.#assignments = this.#assignments.filter(updatedAssignments => updatedAssignments !== task);
    }
    removePerson(person){
        this.#people = this.#people.filter(updatedPeople => updatedPeople !== person);
        this.#restrictions = this.#restrictions.filter(updatedRestrictions => updatedRestrictions !== person);
        this.#assignments = this.#assignments.filter(updatedAssignments => updatedAssignments !== person);
    }
    removeRestriction(restriction){
        this.#restrictions = this.#restrictions.filter(updatedRestrictions => updatedRestrictions !== restriction);
    }

    isBlocked(date, period, task, person){
        return this.#restrictions.some(restriction => restriction.appliesTo(date, period, task, person));
    }

    assign(date, period, task, person){
        if(!this.#dates.includes(date) || !this.#periods.includes(period) ||
           !this.#tasks.includes(task) || !this.#people.includes(person)) {
                throw new Error("Data, Período, Tarefa ou Pessoa assinalados não pertecem a este evento.");
           }

        if(this.isBlocked(date, period, task, person)){
            throw new Error(`${person.name} não está disponível para esta tarefa e/ou periodo.`);
        }

        const busy = this.#assignments.find(assignment => assignment.date === date && 
                                            assignment.period === period &&
                                            assignment.person === person);

        if(busy) {throw new Error(`${person.name} está ocupado com ${busy.task.name} neste periodo.`);}

        const newAssignment = new EventAssignment(date, period, task, person);
        this.#assignments.push(newAssignment);
        return newAssignment;
    }

    unassign(assignment){
        this.#assignments = this.#assignments.filter(updatedAssignments => updatedAssignments !== assignment);
    }

    peopleOn(date, period, task){
        return this.#assignments.filter(assignment => assignment.date === date &&
                                        assignment.period === period &&
                                        assignment.task === task)
                                .map(assignment => assignment.person);
    }

}