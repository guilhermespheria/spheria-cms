import type { Schema, Struct } from '@strapi/strapi';

export interface NavMegaMenuColumn extends Struct.ComponentSchema {
  collectionName: 'components_nav_mega_menu_columns';
  info: {
    displayName: 'Mega Menu Column';
    icon: 'layout';
  };
  attributes: {
    heading: Schema.Attribute.String & Schema.Attribute.Required;
    links: Schema.Attribute.Component<'nav.mega-menu-link', true>;
  };
}

export interface NavMegaMenuLink extends Struct.ComponentSchema {
  collectionName: 'components_nav_mega_menu_links';
  info: {
    displayName: 'Mega Menu Link';
    icon: 'link';
  };
  attributes: {
    label: Schema.Attribute.String & Schema.Attribute.Required;
    sublinks: Schema.Attribute.Component<'nav.sublink', true>;
  };
}

export interface NavNavItem extends Struct.ComponentSchema {
  collectionName: 'components_nav_nav_items';
  info: {
    displayName: 'Nav Item';
    icon: 'bulletList';
  };
  attributes: {
    href: Schema.Attribute.String & Schema.Attribute.Required;
    label: Schema.Attribute.String & Schema.Attribute.Required;
    megaMenuColumns: Schema.Attribute.Component<'nav.mega-menu-column', true>;
  };
}

export interface NavSublink extends Struct.ComponentSchema {
  collectionName: 'components_nav_sublinks';
  info: {
    displayName: 'Sublink';
    icon: 'link';
  };
  attributes: {
    label: Schema.Attribute.String & Schema.Attribute.Required;
  };
}

declare module '@strapi/strapi' {
  export namespace Public {
    export interface ComponentSchemas {
      'nav.mega-menu-column': NavMegaMenuColumn;
      'nav.mega-menu-link': NavMegaMenuLink;
      'nav.nav-item': NavNavItem;
      'nav.sublink': NavSublink;
    }
  }
}
