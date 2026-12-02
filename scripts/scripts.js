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

    // Override do Set para verificação individual da Data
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
        console.log(date);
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

    // Permanece o mesmo get, já que não é necessário alterar
    get name() {return super.name;}

    // Concretização da Data após o set efetivo, já verificado anteriormente
    // no mesmo set
    get date(){

        const [year, month, day] = this.name.split("/").map(Number);

        return new Date(year, month - 1 , day);

    }
}