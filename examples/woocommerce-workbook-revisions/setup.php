<?php
// MIT, copyright (c) 2026 bulldo.gs. Run only through the disposable Blueprint.
require_once '/wordpress/wp-load.php';

if ( ! defined( 'BULLDOGS_WORKBOOK_LAB' ) || BULLDOGS_WORKBOOK_LAB !== true || wp_get_environment_type() !== 'local' ) {
    throw new RuntimeException( 'Start a new WordPress Playground from the supplied Blueprint.' );
}
if ( get_option( 'bulldogs_workbook_lab_complete' ) ) {
    return;
}
if ( ! class_exists( 'WooCommerce' ) || wc_get_orders( array( 'limit' => 1 ) ) || wc_get_products( array( 'limit' => 1 ) ) ) {
    throw new RuntimeException( 'This exercise requires WooCommerce in a fresh, empty practice shop.' );
}

function workbook_lab_download( $name, $file, $id = null ) {
    $download = new WC_Product_Download();
    $download->set_id( $id ?? wp_generate_uuid4() );
    $download->set_name( $name );
    $download->set_file( $file );
    return $download;
}

function workbook_lab_product( $title, $file ) {
    $product = new WC_Product_Simple();
    $product->set_name( $title );
    $product->set_status( 'publish' );
    $product->set_regular_price( '0' );
    $product->set_virtual( true );
    $product->set_downloadable( true );
    $product->set_download_limit( 2 );
    $product->set_download_expiry( 14 );
    $product->set_downloads( array( workbook_lab_download( 'Workshop seats v1', $file ) ) );
    $product->save();
    return $product;
}

function workbook_lab_order( $product, $customer_id ) {
    $order = wc_create_order( array( 'customer_id' => $customer_id ) );
    if ( is_wp_error( $order ) ) {
        throw new RuntimeException( $order->get_error_message() );
    }
    $order->set_billing_email( 'practice-buyer@example.invalid' );
    $order->add_product( $product, 1 );
    $order->calculate_totals();
    $order->update_status( 'completed' );
    return $order;
}

// Use the same available-downloads API that powers the My Account view.
function workbook_lab_snapshot( $customer_id, $order ) {
    $rows = array();
    foreach ( wc_get_customer_available_downloads( $customer_id ) as $entry ) {
        if ( (int) $entry['order_id'] === $order->get_id() ) {
            $rows[ $entry['download_id'] ] = array(
                'name' => $entry['file']['name'],
                'remaining' => (int) $entry['downloads_remaining'],
                'expires' => (string) $entry['access_expires'],
            );
        }
    }
    return $rows;
}

$customer = get_user_by( 'login', 'admin' );
if ( ! $customer ) {
    throw new RuntimeException( 'The practice shop administrator was not found.' );
}
$uploads = wp_upload_dir();
$directory = $uploads['basedir'] . '/woocommerce_uploads';
if ( ! wp_mkdir_p( $directory ) ) {
    throw new RuntimeException( 'Could not create the practice download folder.' );
}
$workbooks = array();
foreach ( array( 'v1', 'v2' ) as $revision ) {
    $name = 'workbook-' . $revision . '.zip';
    if ( ! copy( '/tmp/workbook-lab-' . $name, $directory . '/' . $name ) ) {
        throw new RuntimeException( 'Could not install the original workbook.' );
    }
    $workbooks[ $revision ] = $uploads['baseurl'] . '/woocommerce_uploads/' . $name;
}

$controls = array();
foreach ( array( 'Replace', 'Append' ) as $method ) {
    $product = workbook_lab_product( $method . ' practice workbook', $workbooks['v1'] );
    $order = workbook_lab_order( $product, $customer->ID );
    $controls[ $method ] = array( 'product' => $product, 'early' => $order, 'before' => workbook_lab_snapshot( $customer->ID, $order ) );
}

$body = '<p>Two fictional products start with the same workbook. An order is completed for each product before the update and again afterward. All four orders belong to this disposable shop’s administrator, with a total of zero. The practice shop blocks email.</p>';
$body .= '<p>For the second edition, the new-order allowance changes from 2 downloads in 14 days to 5 in 30 days. Look for the older orders’ original allowance and expiry. The table is a snapshot taken before you try any download.</p>';
$body .= '<table><thead><tr><th>Update</th><th>Order</th><th>Available file</th><th>Remaining</th><th>Expires</th></tr></thead><tbody>';
foreach ( $controls as $method => $control ) {
    $product = $control['product'];
    $existing = $product->get_downloads();
    $old_id = array_key_first( $existing );
    if ( $method === 'Replace' ) {
        // The editor sends the same download ID when replacing the file in its row.
        $downloads = array( workbook_lab_download( 'Workshop seats v2', $workbooks['v2'], $old_id ) );
    } else {
        $downloads = array_values( $existing );
        $downloads[] = workbook_lab_download( 'Workshop seats v2', $workbooks['v2'] );
    }
    $product->set_download_limit( 5 );
    $product->set_download_expiry( 30 );
    $product->set_downloads( $downloads );
    $product->save();
    $late = workbook_lab_order( $product, $customer->ID );
    $early_rows = workbook_lab_snapshot( $customer->ID, $control['early'] );
    $later_rows = workbook_lab_snapshot( $customer->ID, $late );
    $original = $control['before'][ $old_id ] ?? null;
    $retained = $early_rows[ $old_id ] ?? null;
    if ( ! $original || ! $retained || count( $early_rows ) !== 1 || $retained['remaining'] !== 2 || $original['expires'] !== $retained['expires'] || $retained['name'] !== ( $method === 'Replace' ? 'Workshop seats v2' : 'Workshop seats v1' ) ) {
        throw new RuntimeException( 'The existing order did not retain the expected file, limit and expiry for ' . $method );
    }
    if ( count( $later_rows ) !== count( $downloads ) ) {
        throw new RuntimeException( 'Unexpected number of downloads on the later order.' );
    }
    foreach ( array( 'Earlier' => $early_rows, 'Later' => $later_rows ) as $when => $entries ) {
        foreach ( $entries as $entry ) {
            if ( $when === 'Later' && ( $entry['remaining'] !== 5 || $entry['expires'] <= $retained['expires'] ) ) {
                throw new RuntimeException( 'The later order did not receive the revised allowance and expiry.' );
            }
            $body .= '<tr><td>' . esc_html( $method ) . '</td><td>' . esc_html( $when ) . '</td><td>' . esc_html( $entry['name'] ) . '</td><td>' . esc_html( (string) $entry['remaining'] ) . '</td><td>' . esc_html( substr( $entry['expires'], 0, 10 ) ) . '</td></tr>';
        }
    }
}
$body .= '</tbody></table><p>Open <a href="' . esc_url( wc_get_account_endpoint_url( 'downloads' ) ) . '">My Account → Downloads</a> to fetch a workbook using an order’s real allowance. Unzip it and open workshop-seats.xlsx in Google Sheets or another spreadsheet. Only v2 has a “Seats left” column. A successful download uses one allowance.</p>';
$body .= '<p>To inspect the original grants, use <strong>WooCommerce → Orders</strong> and open an order’s downloadable product permissions. To repeat the whole exercise, start another Playground.</p>';
$body .= '<p>Test environment: WooCommerce ' . esc_html( WC_VERSION ) . ', WordPress ' . esc_html( get_bloginfo( 'version' ) ) . '.</p>';
$page_id = wp_insert_post( array( 'post_type' => 'page', 'post_status' => 'publish', 'post_title' => 'Which workbook does the earlier buyer receive?', 'post_name' => 'workbook-revision-practice', 'post_content' => $body ), true );
if ( is_wp_error( $page_id ) ) {
    throw new RuntimeException( $page_id->get_error_message() );
}
update_option( 'bulldogs_workbook_lab_complete', true );
