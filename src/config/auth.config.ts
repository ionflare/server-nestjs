export default () => ({
  jwt: {
    //secret: process.env.JWT_SECRET ?? 'change_me_in_prod',
    secret: process.env.JWT_SECRET ?? '12345',
    expiresIn: parseInt( process.env.JWT_EXPIRES_IN ?? '15m'),
  }
});