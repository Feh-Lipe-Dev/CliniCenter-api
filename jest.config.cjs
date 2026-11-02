module.exports = {
    preset: 'ts-jest',
    testEnvironment: 'node',
    roots: ['<rootDir>/tests'],
    testMatch: ['**/*.test.ts'],
    clearMocks: true,
    collectCoverageFrom: [
        'src/services/AuthService.ts',
        'src/services/AppointmentService.ts',
        'src/services/DoctorService.ts',
        'src/services/PatientService.ts',
    ],
    coverageDirectory: 'coverage',
    coverageReporters: ['text', 'lcov', 'html'],
    transform: {
        '^.+\\.tsx?$': [
            'ts-jest',
            {
                tsconfig: '<rootDir>/tsconfig.test.json',
            },
        ],
    },
}
