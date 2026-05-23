// ============================================================
// SEED SCRIPT - Datos de prueba realistas
// Ejecutar con: npm run db:seed
// ============================================================

import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Iniciando seed de datos...');

  // Limpiar datos existentes
  await prisma.$transaction([
    prisma.reminder.deleteMany(),
    prisma.medication.deleteMany(),
    prisma.vaccine.deleteMany(),
    prisma.medicalRecord.deleteMany(),
    prisma.appointment.deleteMany(),
    prisma.pet.deleteMany(),
    prisma.owner.deleteMany(),
    prisma.user.deleteMany(),
  ]);

  console.log('🗑️  Datos anteriores eliminados');

  // ---- USUARIOS ----
  const hashedPassword = await bcrypt.hash('Admin123!', 12);

  const admin = await prisma.user.create({
    data: {
      email: 'admin@vetsaas.com',
      password: hashedPassword,
      firstName: 'Admin',
      lastName: 'Sistema',
      role: 'ADMIN',
    },
  });

  const vet1 = await prisma.user.create({
    data: {
      email: 'dr.garcia@vetsaas.com',
      password: hashedPassword,
      firstName: 'Carlos',
      lastName: 'García',
      phone: '+54 9 11 2345-6789',
      role: 'VETERINARIO',
    },
  });

  const vet2 = await prisma.user.create({
    data: {
      email: 'dra.lopez@vetsaas.com',
      password: hashedPassword,
      firstName: 'María',
      lastName: 'López',
      phone: '+54 9 11 3456-7890',
      role: 'VETERINARIO',
    },
  });

  const recepcionista = await prisma.user.create({
    data: {
      email: 'recepcion@vetsaas.com',
      password: hashedPassword,
      firstName: 'Laura',
      lastName: 'Martínez',
      phone: '+54 9 11 4567-8901',
      role: 'RECEPCIONISTA',
    },
  });

  console.log('👤 Usuarios creados');

  // ---- DUEÑOS ----
  const owners = await Promise.all([
    prisma.owner.create({
      data: {
        firstName: 'Juan',
        lastName: 'Pérez',
        email: 'juan.perez@email.com',
        phone: '+54 9 11 5678-9012',
        address: 'Av. Corrientes 1234, CABA',
        city: 'Buenos Aires',
      },
    }),
    prisma.owner.create({
      data: {
        firstName: 'Ana',
        lastName: 'González',
        email: 'ana.gonzalez@email.com',
        phone: '+54 9 11 6789-0123',
        address: 'Florida 567, CABA',
        city: 'Buenos Aires',
      },
    }),
    prisma.owner.create({
      data: {
        firstName: 'Roberto',
        lastName: 'Fernández',
        email: 'roberto.f@email.com',
        phone: '+54 9 11 7890-1234',
        address: 'Belgrano 890',
        city: 'Córdoba',
      },
    }),
    prisma.owner.create({
      data: {
        firstName: 'Sofía',
        lastName: 'Rodríguez',
        phone: '+54 9 11 8901-2345',
        city: 'Rosario',
      },
    }),
  ]);

  console.log('👥 Dueños creados');

  // ---- MASCOTAS ----
  const pets = await Promise.all([
    prisma.pet.create({
      data: {
        name: 'Firulais',
        species: 'PERRO',
        breed: 'Labrador Retriever',
        age: 3,
        weight: 28.5,
        ownerId: owners[0].id,
        observations: 'Alérgico al pollo. Muy activo.',
      },
    }),
    prisma.pet.create({
      data: {
        name: 'Luna',
        species: 'GATO',
        breed: 'Siamés',
        age: 5,
        weight: 4.2,
        ownerId: owners[1].id,
        microchip: '985112345678901',
      },
    }),
    prisma.pet.create({
      data: {
        name: 'Rocky',
        species: 'PERRO',
        breed: 'Pastor Alemán',
        age: 7,
        weight: 35.0,
        ownerId: owners[2].id,
        observations: 'Displasia de cadera leve.',
      },
    }),
    prisma.pet.create({
      data: {
        name: 'Michi',
        species: 'GATO',
        breed: 'Persa',
        age: 2,
        weight: 3.8,
        ownerId: owners[1].id,
      },
    }),
    prisma.pet.create({
      data: {
        name: 'Max',
        species: 'PERRO',
        breed: 'Golden Retriever',
        age: 1,
        weight: 22.0,
        ownerId: owners[3].id,
      },
    }),
  ]);

  console.log('🐾 Mascotas creadas');

  // ---- TURNOS ----
  const now = new Date();
  const appointments = await Promise.all([
    // Turno de hoy
    prisma.appointment.create({
      data: {
        date: new Date(now.getFullYear(), now.getMonth(), now.getDate(), 9, 0),
        reason: 'Control anual y vacunación',
        status: 'CONFIRMADO',
        petId: pets[0].id,
        veterinarianId: vet1.id,
      },
    }),
    // Turno de hoy
    prisma.appointment.create({
      data: {
        date: new Date(now.getFullYear(), now.getMonth(), now.getDate(), 11, 30),
        reason: 'Consulta dermatológica',
        status: 'PENDIENTE',
        petId: pets[1].id,
        veterinarianId: vet2.id,
      },
    }),
    // Turno mañana
    prisma.appointment.create({
      data: {
        date: new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 10, 0),
        reason: 'Revisión post-operatoria',
        status: 'PENDIENTE',
        petId: pets[2].id,
        veterinarianId: vet1.id,
      },
    }),
    // Turno pasado (completado)
    prisma.appointment.create({
      data: {
        date: new Date(now.getFullYear(), now.getMonth(), now.getDate() - 3, 14, 0),
        reason: 'Castración',
        status: 'COMPLETADO',
        petId: pets[3].id,
        veterinarianId: vet2.id,
      },
    }),
    // Turno próxima semana
    prisma.appointment.create({
      data: {
        date: new Date(now.getFullYear(), now.getMonth(), now.getDate() + 7, 9, 30),
        reason: 'Primera consulta y chip',
        status: 'PENDIENTE',
        petId: pets[4].id,
        veterinarianId: vet1.id,
      },
    }),
  ]);

  console.log('📅 Turnos creados');

  // ---- HISTORIAL CLÍNICO ----
  const mr1 = await prisma.medicalRecord.create({
    data: {
      petId: pets[0].id,
      veterinarianId: vet1.id,
      date: new Date(now.getFullYear(), now.getMonth() - 3, 15),
      diagnosis: 'Dermatitis alérgica leve',
      treatment: 'Antihistamínico oral + shampoo medicado',
      observations: 'Reacción al pollo confirmada. Dieta hipoalergénica recomendada.',
      weight: 27.8,
      temperature: 38.5,
      vaccines: {
        create: [
          {
            name: 'Séxtuple',
            brand: 'Nobivac',
            dose: '1ml IM',
            applicationDate: new Date(now.getFullYear(), now.getMonth() - 3, 15),
            nextDueDate: new Date(now.getFullYear(), now.getMonth() + 9, 15),
            lot: 'LOT2024001',
          },
          {
            name: 'Antirrábica',
            brand: 'Rabisin',
            dose: '1ml SC',
            applicationDate: new Date(now.getFullYear(), now.getMonth() - 3, 15),
            nextDueDate: new Date(now.getFullYear() + 1, now.getMonth() - 3, 15),
          },
        ],
      },
      medications: {
        create: [
          {
            name: 'Cetirizina',
            dose: '10mg',
            frequency: 'Cada 24hs',
            duration: '30 días',
            startDate: new Date(now.getFullYear(), now.getMonth() - 3, 15),
            endDate: new Date(now.getFullYear(), now.getMonth() - 2, 15),
          },
        ],
      },
    },
  });

  // ---- RECORDATORIOS ----
  await Promise.all([
    prisma.reminder.create({
      data: {
        petId: pets[0].id,
        type: 'VACUNA',
        title: 'Refuerzo Séxtuple - Firulais',
        description: 'Vence refuerzo anual de vacuna séxtuple',
        dueDate: new Date(now.getFullYear(), now.getMonth() + 9, 15),
        status: 'PENDIENTE',
      },
    }),
    prisma.reminder.create({
      data: {
        petId: pets[1].id,
        type: 'CONTROL',
        title: 'Control anual - Luna',
        description: 'Control de rutina anual',
        dueDate: new Date(now.getFullYear(), now.getMonth() + 1, 10),
        status: 'PENDIENTE',
      },
    }),
    prisma.reminder.create({
      data: {
        petId: pets[2].id,
        type: 'DESPARASITACION',
        title: 'Desparasitación - Rocky',
        description: 'Tratamiento antiparasitario trimestral',
        dueDate: new Date(now.getFullYear(), now.getMonth(), now.getDate() + 5),
        status: 'PENDIENTE',
      },
    }),
  ]);

  console.log('🔔 Recordatorios creados');

  console.log('\n✅ Seed completado exitosamente!\n');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('🔑 CREDENCIALES DE ACCESO:');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('ADMIN       → admin@vetsaas.com');
  console.log('VET 1       → dr.garcia@vetsaas.com');
  console.log('VET 2       → dra.lopez@vetsaas.com');
  console.log('RECEPCIÓN   → recepcion@vetsaas.com');
  console.log('PASSWORD    → Admin123!');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
}

main()
  .catch((e) => {
    console.error('❌ Error en seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
