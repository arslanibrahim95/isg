import React from 'react';
import { Page, Text, View, Document, StyleSheet, Font } from '@react-pdf/renderer';

// Register a font that supports Turkish characters if needed. 
// For now, we use standard Helvetica which has basic support, but for full Turkish support 
// we might need to register a custom font like Roboto or Open Sans.
// Font.register({ family: 'Roboto', src: 'https://cdnjs.cloudflare.com/ajax/libs/ink/3.1.10/fonts/Roboto/roboto-light-webfont.ttf' });

const styles = StyleSheet.create({
    page: {
        flexDirection: 'column',
        backgroundColor: '#FFFFFF',
        padding: 30,
        fontFamily: 'Helvetica',
    },
    header: {
        flexDirection: 'row',
        borderBottomWidth: 1,
        borderBottomColor: '#000',
        paddingBottom: 10,
        marginBottom: 20,
        alignItems: 'center',
    },
    logo: {
        width: 60,
        height: 60,
        backgroundColor: '#eee', // Placeholder
        marginRight: 20,
        justifyContent: 'center',
        alignItems: 'center',
    },
    logoText: {
        fontSize: 10,
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        flex: 1,
        textAlign: 'center',
    },
    headerMeta: {
        fontSize: 8,
        width: 100,
        textAlign: 'right',
    },
    section: {
        margin: 10,
        padding: 10,
        flexGrow: 1,
    },
    infoGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        marginBottom: 20,
        borderWidth: 1,
        borderColor: '#ccc',
    },
    infoItem: {
        width: '50%',
        padding: 5,
        borderBottomWidth: 1,
        borderBottomColor: '#eee',
        borderRightWidth: 1,
        borderRightColor: '#eee',
    },
    infoLabel: {
        fontSize: 8,
        color: '#666',
        marginBottom: 2,
    },
    infoValue: {
        fontSize: 10,
        fontWeight: 'bold',
    },
    table: {
        display: 'flex',
        width: 'auto',
        borderStyle: 'solid',
        borderWidth: 1,
        borderRightWidth: 0,
        borderBottomWidth: 0,
    },
    tableRow: {
        margin: 'auto',
        flexDirection: 'row',
    },
    tableColHeader: {
        width: '20%',
        borderStyle: 'solid',
        borderWidth: 1,
        borderLeftWidth: 0,
        borderTopWidth: 0,
        backgroundColor: '#f0f0f0',
        padding: 5,
    },
    tableCol: {
        width: '20%',
        borderStyle: 'solid',
        borderWidth: 1,
        borderLeftWidth: 0,
        borderTopWidth: 0,
        padding: 5,
    },
    tableCellHeader: {
        fontSize: 9,
        fontWeight: 'bold',
    },
    tableCell: {
        fontSize: 9,
    },
    footer: {
        position: 'absolute',
        bottom: 30,
        left: 30,
        right: 30,
        textAlign: 'center',
        fontSize: 8,
        color: '#999',
        borderTopWidth: 1,
        borderTopColor: '#eee',
        paddingTop: 10,
    },
});

type TrainingPdfProps = {
    training: {
        title: string;
        date: string;
        educator: string | null;
        location: string | null;
        participants: Array<{
            personnel: {
                firstName: string;
                lastName: string;
                jobTitle: string | null;
                tcNo: string | null;
            }
        }>;
    };
};

export const TrainingPdfDocument = ({ training }: TrainingPdfProps) => (
    <Document>
        <Page size="A4" style={styles.page}>
            {/* Header */}
            <View style={styles.header}>
                <View style={styles.logo}>
                    <Text style={styles.logoText}>LOGO</Text>
                </View>
                <Text style={styles.headerTitle}>EĞİTİM KATILIM FORMU</Text>
                <View style={styles.headerMeta}>
                    <Text>Doc No: FR-01</Text>
                    <Text>Rev: 00</Text>
                    <Text>Date: 2024</Text>
                </View>
            </View>

            {/* Info Section */}
            <View style={styles.infoGrid}>
                <View style={styles.infoItem}>
                    <Text style={styles.infoLabel}>Eğitim Konusu</Text>
                    <Text style={styles.infoValue}>{training.title}</Text>
                </View>
                <View style={styles.infoItem}>
                    <Text style={styles.infoLabel}>Tarih</Text>
                    <Text style={styles.infoValue}>{new Date(training.date).toLocaleDateString()}</Text>
                </View>
                <View style={styles.infoItem}>
                    <Text style={styles.infoLabel}>Eğitimci</Text>
                    <Text style={styles.infoValue}>{training.educator || '-'}</Text>
                </View>
                <View style={styles.infoItem}>
                    <Text style={styles.infoLabel}>Yer</Text>
                    <Text style={styles.infoValue}>{training.location || '-'}</Text>
                </View>
            </View>

            {/* Participants Table */}
            <View style={styles.table}>
                <View style={styles.tableRow}>
                    <View style={{ ...styles.tableColHeader, width: '10%' }}>
                        <Text style={styles.tableCellHeader}>No</Text>
                    </View>
                    <View style={{ ...styles.tableColHeader, width: '20%' }}>
                        <Text style={styles.tableCellHeader}>TC No</Text>
                    </View>
                    <View style={{ ...styles.tableColHeader, width: '30%' }}>
                        <Text style={styles.tableCellHeader}>Ad Soyad</Text>
                    </View>
                    <View style={{ ...styles.tableColHeader, width: '20%' }}>
                        <Text style={styles.tableCellHeader}>Görevi</Text>
                    </View>
                    <View style={{ ...styles.tableColHeader, width: '20%' }}>
                        <Text style={styles.tableCellHeader}>İmza</Text>
                    </View>
                </View>

                {training.participants.map((p, index) => (
                    <View style={styles.tableRow} key={index}>
                        <View style={{ ...styles.tableCol, width: '10%' }}>
                            <Text style={styles.tableCell}>{index + 1}</Text>
                        </View>
                        <View style={{ ...styles.tableCol, width: '20%' }}>
                            <Text style={styles.tableCell}>{p.personnel.tcNo || '-'}</Text>
                        </View>
                        <View style={{ ...styles.tableCol, width: '30%' }}>
                            <Text style={styles.tableCell}>{p.personnel.firstName} {p.personnel.lastName}</Text>
                        </View>
                        <View style={{ ...styles.tableCol, width: '20%' }}>
                            <Text style={styles.tableCell}>{p.personnel.jobTitle || '-'}</Text>
                        </View>
                        <View style={{ ...styles.tableCol, width: '20%' }}>
                            <Text style={styles.tableCell}></Text>
                        </View>
                    </View>
                ))}
            </View>

            {/* Footer */}
            <Text style={styles.footer}>
                Bu belge Dijital İSG Yönetim Sistemi tarafından otomatik oluşturulmuştur.
            </Text>
        </Page>
    </Document>
);
