// Test de bout en bout : parcours utilisateur complet,
// du navigateur jusqu'au fichier JSON de l'API.
describe('DevBoard - parcours utilisateur', () => {
  it("affiche l'application et la version de l'API", () => {
    cy.visit('/');
    cy.contains('h1', 'DevBoard');
    cy.get('[data-cy="version"]').should('not.have.text', '?');
  });

  it('ajoute, coche puis supprime une tâche', () => {
    const title = `Tâche E2E ${Date.now()}`;

    cy.visit('/');
    cy.get('[data-cy="task-input"]').type(title);
    cy.get('[data-cy="task-form"]').submit();

    cy.contains('[data-cy="task"]', title).as('task').should('exist');

    cy.get('@task').find('[data-cy="task-toggle"]').check();
    cy.get('@task').should('have.class', 'done');

    cy.get('@task').find('[data-cy="task-remove"]').click();
    cy.contains('[data-cy="task"]', title).should('not.exist');
  });
});
