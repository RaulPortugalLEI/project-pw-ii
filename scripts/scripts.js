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
    // múltiplas instâncias de um elemento existente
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

        // Utilização da constante isReal para verificar se a Date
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

class Period extends EventElement {

    // Mapa privado estático dos tempos para simplificar o uso a duas variáveis
    static #TIMEMAP = {
        Manhã: "09:00 - 13:00",
        Tarde: "14:00 - 18:00",
    };

    constructor(time){
        super(time);
    }

    // Override do Getter para que não retorne undefined
    get name() {return super.name;}

    // Override do Setter para verificar individualmente se o Período
    // de tempo é válido de acordo com o apresentado
    set name(newPeriod){
        const periodText = String(newPeriod ?? "").trim();

        // Confirmação apenas para verificar se o período introduzido
        // é de facto um dos disponíveis, para eventual debug
        const confirmation = Object.keys(Period.#TIMEMAP)
                                   .find(key => key.toLowerCase() === periodText.toLowerCase());

        if (!confirmation) {
            throw new Error(`Período Inválido "${periodText}. Permitidos: ${Period.allowed.join(", ")}"`);
        }

        super.name = confirmation;
    }

    // Getter das horas para comparar futuramente á esquematização
    get hours() {return Period.#TIMEMAP[this.name];}

    // Getter apenas para retornar as possibilidades de Período
    static get allowed() {return Object.keys(Period.#TIMEMAP);}

    toString() {return `${this.name} (${this.hours})`;}

}

class Task extends EventElement {

    #minimumPeople;

    constructor(name, minimumPeople = 0){
        super(name);
        this.minimumPeople = minimumPeople;
    }

    get minimumPeople() {return this.#minimumPeople};

    set minimumPeople(number){ 
        // TODO
    }

}