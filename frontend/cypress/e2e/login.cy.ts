describe('template spec', () => {
  it('passes', () => {
    cy.visit('/');
    cy.url().should('contain', '/auth/login');
    cy.findByLabelText(/E-mail/i).type('daniel@schulz.codes');
    cy.findByLabelText(/Passwort/i).type('12345678');
    cy.findByText('Login User').click();
    cy.url().should('contain', '/home');
  });

  it('should redirect to login', () => {
    cy.visit('/home');
    cy.url().should('contain', '/auth/login');
  });
});
