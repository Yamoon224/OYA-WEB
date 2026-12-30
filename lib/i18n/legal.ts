/**
 * The four legal documents. They describe what the system really does: update them when a rule
 * or a piece of data changes. Text between [ ] is for the publisher to fill in, and is highlighted.
 * To be reviewed by a lawyer before going live.
 */
export interface LegalSection {
  title: string;
  paragraphs?: string[];
  items?: string[];
}

export interface LegalDocument {
  title: string;
  updated: string;
  intro: string;
  sections: LegalSection[];
}

const updated = '29 décembre 2026';

export const notice: LegalDocument = {
  title: 'Mentions légales',
  updated,
  intro: 'Ces informations identifient l’éditeur et l’hébergeur du service de réservation.',
  sections: [
    {
      title: 'Éditeur du service',
      items: [
        'Raison sociale : [À compléter : nom de la société]',
        'Forme juridique et capital : [À compléter]',
        'Siège social : [À compléter : adresse complète]',
        'Registre du commerce (RCCM) : [À compléter : numéro]',
        'Compte contribuable ou NINEA : [À compléter : numéro]',
      ],
    },
    {
      title: 'Directeur de la publication',
      paragraphs: ['[À compléter : nom et fonction]'],
    },
    {
      title: 'Nous contacter',
      items: [
        'Adresse e-mail : [À compléter]',
        'Téléphone : [À compléter]',
        'Courrier : à l’adresse du siège social indiquée ci-dessus',
      ],
    },
    {
      title: 'Hébergement',
      items: [
        'Hébergeur : [À compléter : nom de l’hébergeur]',
        'Adresse : [À compléter]',
        'Téléphone ou site web : [À compléter]',
      ],
    },
    {
      title: 'Propriété intellectuelle',
      paragraphs: [
        'La structure du service, ses textes, son logo et son code sont protégés. Toute reproduction ou réutilisation sans autorisation écrite de l’éditeur est interdite.',
        'Les logos des moyens de règlement (Visa, Mastercard, Orange Money, MTN MoMo, Wave, Moov Money) sont des marques de leurs propriétaires respectifs. Ils indiquent uniquement les moyens acceptés.',
        'Les photos de démonstration proviennent du domaine public (CC0 ou Public Domain Mark).',
      ],
    },
    {
      title: 'Responsabilité',
      paragraphs: [
        'L’éditeur s’efforce d’assurer l’exactitude des informations publiées et la disponibilité du service. Des interruptions peuvent survenir pour maintenance ou pour des raisons extérieures à sa volonté.',
      ],
    },
    {
      title: 'Données personnelles',
      paragraphs: [
        'Le traitement de vos données est décrit dans la politique de confidentialité et dans la page « Vie privée et cookies ».',
      ],
    },
    {
      title: 'Droit applicable',
      paragraphs: ['Les présentes mentions sont soumises au droit de [À compléter : pays].'],
    },
  ],
};

export const terms: LegalDocument = {
  title: 'Conditions générales d’utilisation',
  updated,
  intro:
    'Ces conditions encadrent l’utilisation du service de réservation. En créant un compte ou en réservant, vous les acceptez.',
  sections: [
    {
      title: '1. Objet du service',
      paragraphs: [
        'Le service permet de consulter la disponibilité de salles, bureaux, studios et appartements, puis de les réserver par créneau ou à la journée auprès des établissements proposés.',
      ],
    },
    {
      title: '2. Compte',
      items: [
        'La consultation est libre. Un compte est nécessaire pour réserver.',
        'Vous devez fournir des informations exactes et confirmer votre adresse e-mail avant de réserver.',
        'Votre mot de passe compte au moins 12 caractères. Vous le gardez secret et vous répondez des actions faites depuis votre compte.',
        'Prévenez-nous sans délai si vous pensez que quelqu’un d’autre utilise votre compte.',
        'Vous pouvez supprimer votre compte à tout moment depuis votre profil.',
      ],
    },
    {
      title: '3. Réservation',
      items: [
        'La réservation se fait en trois étapes : le créneau ou les dates, vos informations, puis le récapitulatif à valider.',
        'Le nombre de personnes ne peut pas dépasser la capacité de la ressource.',
        'Un délai minimal avant le début peut s’appliquer : les créneaux trop proches ne sont pas proposés.',
        'Chaque réservation reçoit un numéro, rappelé dans l’e-mail récapitulatif.',
      ],
    },
    {
      title: '4. Confirmation',
      paragraphs: [
        'Selon la ressource, la réservation est confirmée immédiatement ou soumise à la validation de l’établissement. La fiche de la ressource l’indique avant que vous réserviez.',
        'Une demande en attente à laquelle l’établissement n’a pas répondu expire au bout de 24 heures, et au plus tard à l’heure de début. Le créneau est alors libéré. L’établissement peut aussi refuser une demande.',
      ],
    },
    {
      title: '5. Annulation et report',
      items: [
        'L’annulation en ligne est gratuite jusqu’au délai indiqué sur la fiche de la ressource, avant le début. Ce délai est figé au moment de votre réservation.',
        'Passé ce délai, l’annulation en ligne n’est plus possible : contactez l’établissement.',
        'Le report en ligne est proposé pour les réservations confirmées automatiquement, dans le même délai que l’annulation. Le prix unitaire convenu est conservé.',
        'L’établissement peut annuler une réservation pour un motif légitime (fermeture, incident). Vous en êtes informé.',
      ],
    },
    {
      title: '6. Absence',
      paragraphs: [
        'Si vous ne vous présentez pas, l’établissement peut enregistrer la réservation comme « Absent ». Des absences répétées peuvent conduire à la désactivation de votre compte.',
      ],
    },
    {
      title: '7. Prix et règlement',
      paragraphs: [
        'Les prix sont affichés en francs CFA, par créneau ou par jour. Aucun paiement n’est demandé en ligne : vous réglez sur place, à votre arrivée, avec l’un des moyens acceptés par l’établissement.',
        '[À compléter : taxes comprises ou non, facturation, caution éventuelle]',
      ],
    },
    {
      title: '8. Utilisation des lieux',
      items: [
        'Respectez les horaires réservés, la capacité annoncée et les règles de l’établissement.',
        'Laissez les lieux et le matériel dans l’état où vous les avez trouvés.',
        'Vous répondez des dégradations causées par vous ou vos invités.',
        'Les activités illicites sont interdites.',
      ],
    },
    {
      title: '9. Usage du service',
      paragraphs: [
        'Il est interdit de perturber le service, d’en contourner les protections, de réserver sans intention de venir ou d’utiliser des robots pour occuper des créneaux.',
      ],
    },
    {
      title: '10. Responsabilité',
      paragraphs: [
        'L’éditeur met en œuvre les moyens raisonnables pour assurer le bon fonctionnement du service. Il n’est pas responsable des interruptions dues à votre connexion, à un cas de force majeure ou à un tiers.',
      ],
    },
    {
      title: '11. Modification des conditions',
      paragraphs: [
        'Ces conditions peuvent évoluer. La date de mise à jour figure en haut de la page. Une réservation reste soumise aux conditions en vigueur le jour où vous l’avez faite.',
      ],
    },
    {
      title: '12. Droit applicable et litiges',
      paragraphs: [
        'Ces conditions sont soumises au droit de [À compléter : pays]. En cas de difficulté, contactez-nous d’abord pour chercher une solution amiable. À défaut, le litige relève de [À compléter : tribunal compétent].',
      ],
    },
  ],
};

export const privacy: LegalDocument = {
  title: 'Politique de confidentialité',
  updated,
  intro:
    'Cette politique explique quelles données personnelles nous traitons, pourquoi, et comment exercer vos droits.',
  sections: [
    {
      title: '1. Responsable du traitement',
      paragraphs: [
        '[À compléter : nom de la société, adresse, adresse e-mail du contact pour les données personnelles]',
      ],
    },
    {
      title: '2. Données collectées',
      items: [
        'Compte : nom, adresse e-mail, téléphone (facultatif), mot de passe conservé sous forme chiffrée irréversible.',
        'Réservations : ressource, dates et horaires, nombre de personnes, prix, statut et historique.',
        'Préférences : choix des notifications et des messages commerciaux.',
        'Avis : note et commentaire que vous publiez, visibles de tous avec votre prénom, jusqu’à ce que vous les supprimiez ou fermiez votre compte.',
        'Données techniques : adresse IP et navigateur liés à votre session, journal des actions sensibles.',
        'Application mobile : identifiant de l’appareil pour les notifications, si vous les acceptez.',
      ],
    },
    {
      title: '3. Finalités et bases légales',
      items: [
        'Gérer votre compte et vos réservations (exécution du contrat).',
        'Vous envoyer les confirmations, changements et rappels de réservation (exécution du contrat).',
        'Protéger le service contre la fraude et les abus, et conserver une trace des actions sensibles (intérêt légitime).',
        'Vous envoyer des messages commerciaux, uniquement si vous l’avez accepté (consentement, retirable à tout moment).',
      ],
    },
    {
      title: '4. Destinataires',
      paragraphs: [
        'Le personnel habilité de l’établissement concerné voit les informations utiles à votre réservation.',
        'Nos prestataires techniques n’y accèdent que pour faire fonctionner le service : [À compléter : hébergeur, envoi des e-mails, notifications, suivi des erreurs]. Nous ne vendons pas vos données.',
      ],
    },
    {
      title: '5. Transferts hors du pays',
      paragraphs: ['[À compléter : pays où sont hébergées les données et garanties appliquées en cas de transfert]'],
    },
    {
      title: '6. Durée de conservation',
      items: [
        'Compte : tant qu’il existe. Vous pouvez le supprimer à tout moment.',
        'À la suppression : vos réservations à venir sont annulées ; les réservations passées sont conservées sans votre nom ni votre téléphone.',
        'Journal des actions sensibles et sauvegardes : [À compléter : durée de conservation]',
      ],
    },
    {
      title: '7. Sécurité',
      paragraphs: [
        'Les échanges sont chiffrés (HTTPS), les mots de passe ne sont jamais conservés en clair, l’accès du personnel est limité selon son rôle et protégé par une double authentification.',
      ],
    },
    {
      title: '8. Vos droits',
      paragraphs: [
        'Vous pouvez accéder à vos données, les télécharger, les corriger et les supprimer depuis votre profil. Vous pouvez aussi vous opposer à un traitement ou demander sa limitation en nous écrivant.',
        'En cas de désaccord, vous pouvez saisir l’autorité de protection des données de votre pays : l’ARTCI en Côte d’Ivoire (loi n° 2013-450 du 19 juin 2013) ou la Commission de protection des données personnelles au Sénégal (loi n° 2008-12 du 25 janvier 2008).',
      ],
    },
    {
      title: '9. Évolution de cette politique',
      paragraphs: ['La date de mise à jour figure en haut de la page..'],
    },
  ],
};

export const cookies: LegalDocument = {
  title: 'Vie privée et cookies',
  updated,
  intro:
    'Un cookie est un petit fichier déposé par le site dans votre navigateur. Nous n’utilisons que ceux qui sont nécessaires au fonctionnement : ni publicité, ni mesure d’audience, ni suivi entre sites.',
  sections: [
    {
      title: 'Cookies utilisés',
      items: [
        'Cookie de session : garde votre connexion ouverte. Il expire après 2 heures sans activité.',
        'XSRF-TOKEN : protège vos formulaires contre les envois frauduleux. Même durée que la session.',
        'theme : retient votre choix du thème clair ou sombre pendant 1 an. Il n’est créé que si vous changez de thème.',
      ],
    },
    {
      title: 'Autre stockage dans le navigateur',
      paragraphs: [
        'La sélection en cours (ressource, date, créneau) est gardée le temps de votre visite, pour ne pas la perdre pendant la connexion. Elle est effacée à la fermeture de l’onglet.',
      ],
    },
    {
      title: 'Pourquoi aucun bandeau de consentement',
      paragraphs: [
        'Ces éléments sont indispensables au service que vous demandez ou enregistrent un choix que vous faites vous-même. Si un outil de mesure ou de publicité était ajouté, votre accord vous serait demandé avant.',
      ],
    },
    {
      title: 'Gérer les cookies',
      paragraphs: [
        'Vous pouvez les effacer ou les bloquer dans les réglages de votre navigateur. Sans le cookie de session, la connexion et la réservation ne fonctionnent pas.',
      ],
    },
    {
      title: 'Services extérieurs',
      paragraphs: [
        'Les polices et les images du site sont servies par nos propres serveurs. Un service de suivi des erreurs peut recevoir des informations techniques en cas de panne : [À compléter : nom du prestataire, ou « aucun »].',
      ],
    },
  ],
};
